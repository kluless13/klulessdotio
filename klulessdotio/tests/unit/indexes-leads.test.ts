import { beforeAll, describe, expect, it } from "vitest"
import { fixtureFetch } from "@/lib/indexes/fixtureFetch"
import { fetchFred } from "@/lib/indexes/fred"
import { leadSummary, peakLeads, shareMoves, shareRose, troughLeads, troughSummary, type Lead } from "@/lib/indexes/leads"
import { addMonths, monthsBetween, ratio, smooth3 } from "@/lib/indexes/months"
import { recessions, type Recession } from "@/lib/indexes/recessions"
import type { Series } from "@/lib/indexes/types"

const f = fixtureFetch("tests/fixtures/indexes")
const load = (id: string) => fetchFred(id, f)
const months = (leads: Lead[]) => leads.map((l) => [l.recession.label, l.result === "lead" ? l.months : l.result])

// Builds a monthly series from a start month and values.
const monthly = (from: string, values: number[]): Series => values.map((value, i) => ({ month: addMonths(from, i), value }))

let usrec: Series = []
let recs: Recession[] = []
beforeAll(async () => {
  usrec = await load("USREC")
  recs = recessions(usrec)
})

describe("months", () => {
  it("adds and counts months across years", () => {
    expect(addMonths("2019-11", 3)).toBe("2020-02")
    expect(addMonths("2020-02", -14)).toBe("2018-12")
    expect(monthsBetween("2019-11", "2020-02")).toBe(3)
    expect(monthsBetween("2020-02", "2019-11")).toBe(-3)
  })

  it("smooth3 averages neighbours and does not average across a gap", () => {
    const s: Series = [
      { month: "2020-01", value: 1 },
      { month: "2020-02", value: 2 },
      { month: "2020-03", value: 6 },
      { month: "2020-05", value: 9 },
      { month: "2020-06", value: 9 },
      { month: "2020-07", value: 9 },
    ]
    expect(smooth3(s)).toEqual([
      { month: "2020-02", value: 3 },
      { month: "2020-06", value: 9 },
    ])
  })

  it("ratio divides matching months as a percentage", () => {
    expect(ratio(monthly("2020-01", [1, 2, 3]), monthly("2020-02", [10, 10]))).toEqual([
      { month: "2020-02", value: 20 },
      { month: "2020-03", value: 30 },
    ])
  })
})

describe("recessions", () => {
  it("reads NBER spans from USREC", () => {
    const since1980 = recs.filter((r) => r.start >= "1980-01")
    expect(since1980.map((r) => r.label)).toEqual(["1980", "1981", "1990", "2001", "2008", "2020"])
    expect(since1980[4]).toEqual({ peak: "2007-12", start: "2008-01", trough: "2009-06", label: "2008" })
    expect(recessions(usrec, "1980-01")).toHaveLength(6)
  })

  it("closes a recession still running at the series end on the last month", () => {
    const r = recessions(monthly("2020-01", [0, 0, 1, 1]))
    expect(r).toEqual([{ peak: "2020-02", start: "2020-03", trough: "2020-04", label: "2020" }])
  })
})

describe("peakLeads on real data", () => {
  it("RV shipments", async () => {
    expect(months(peakLeads(await load("IPG336214S"), recs))).toEqual([["1980", 18], ["1981", 9], ["1990", 6], ["2001", 15], ["2008", "no clear peak"], ["2020", 10]])
  })

  it("heavy trucks", async () => {
    expect(months(peakLeads(await load("HTRUCKSSAAR"), recs))).toEqual([["1980", 15], ["1981", "no clear peak"], ["1990", 20], ["2001", 18], ["2008", 21], ["2020", 7]])
  })

  it("copper says no data before 1992", async () => {
    expect(months(peakLeads(await load("PCOPPUSDM"), recs))).toEqual([["1980", "no data"], ["1981", "no data"], ["1990", "no data"], ["2001", 7], ["2008", 4], ["2020", "no clear peak"]])
  })

  it("cardboard boxes", async () => {
    expect(months(peakLeads(await load("IPN32221S"), recs))).toEqual([["1980", 21], ["1981", 7], ["1990", "no clear peak"], ["2001", "no clear peak"], ["2008", "no clear peak"], ["2020", 22]])
  })

  it("truck freight", async () => {
    expect(months(peakLeads(await load("TRUCKD11"), recs))).toEqual([["1980", "no data"], ["1981", "no data"], ["1990", "no data"], ["2001", "no data"], ["2008", "no clear peak"], ["2020", 7]])
  })

  it("haircuts", async () => {
    expect(months(peakLeads(await load("CES8081200001"), recs))).toEqual([["1980", "no data"], ["1981", "no data"], ["1990", "no data"], ["2001", "no clear peak"], ["2008", "no clear peak"], ["2020", 2]])
  })
})

describe("peak rule edges", () => {
  it("the 1981 window starts after the 1980 trough", () => {
    // 1980 recession 1980-02..1980-07, 1981 recession 1981-08..1982-11. A huge high in 1979 must not count for 1981.
    const usrec = monthly("1978-01", Array.from({ length: 72 }, (_, i) => {
      const m = addMonths("1978-01", i)
      return (m >= "1980-02" && m <= "1980-07") || (m >= "1981-08" && m <= "1982-11") ? 1 : 0
    }))
    const values = Array.from({ length: 72 }, (_, i) => {
      const m = addMonths("1978-01", i)
      if (m === "1979-06") return 500
      if (m === "1981-02") return 120
      return 100
    })
    const leads = peakLeads(monthly("1978-01", values), recessions(usrec), { smooth: false })
    expect(months(leads)).toEqual([["1980", 8], ["1981", 6]])
  })

  it("a peak on the window's edge is no clear peak", () => {
    const usrec = monthly("2018-01", [...Array(30).fill(0), 1, 1, 0])
    // Falling the whole way: the top is the window's first month.
    const values = Array.from({ length: 33 }, (_, i) => 200 - i)
    expect(months(peakLeads(monthly("2018-01", values), recessions(usrec), { smooth: false }))).toEqual([["2020", "no clear peak"]])
  })

  it("a fall under 3% is no clear peak", () => {
    const usrec = monthly("2018-01", [...Array(30).fill(0), 1, 1, 0])
    const values = Array.from({ length: 33 }, (_, i) => (i === 20 ? 102 : 100))
    expect(months(peakLeads(monthly("2018-01", values), recessions(usrec), { smooth: false }))).toEqual([["2020", "no clear peak"]])
  })
})

describe("summaries", () => {
  it("counts RV honestly", async () => {
    const rv = await load("IPG336214S")
    expect(leadSummary(peakLeads(rv, recs), rv[0].month)).toBe("Peaked 6 to 18 months before 5 of the 6 recessions since 1980.")
  })

  it("names where a short series starts", async () => {
    const copper = await load("PCOPPUSDM")
    expect(leadSummary(peakLeads(copper, recs), copper[0].month)).toBe("Peaked 4 to 7 months before 2 of the 3 recessions since its data starts in 1992.")
  })

  const lead = (label: string, m: number | null): Lead => ({
    recession: { peak: "", start: `${label}-01`, trough: "", label },
    months: m,
    result: m === null ? "no clear peak" : "lead",
  })

  it("says so when nothing counts", () => {
    expect(leadSummary([lead("2008", null), lead("2020", null)], "2006-01")).toBe("No clear peak before any of the 2 recessions it covers.")
  })

  it("uses one number when the range is one value", () => {
    expect(leadSummary([lead("2008", null), lead("2020", 7)], "2006-01")).toBe("Peaked 7 months before 1 of the 2 recessions since its data starts in 2006.")
  })
})

describe("troughs", () => {
  it("finds the low around a recession's end", () => {
    const usrec = monthly("2018-01", [...Array(30).fill(0), 1, 1, 1, ...Array(20).fill(0)])
    // Low at month 28 (2020-05), trough is month 32 (2020-09): the low came 4 months before the end.
    const values = Array.from({ length: 53 }, (_, i) => 100 - 20 * Math.max(0, 1 - Math.abs(i - 28) / 10))
    const t = troughLeads(monthly("2018-01", values), recessions(usrec), { smooth: false })
    expect(months(t)).toEqual([["2020", -4]])
    expect(troughSummary(t, "2018-01")).toBe("Its low came 4 months before the end of 1 of the 1 recessions since its data starts in 2018.")
  })

  it("describes lows on both sides of the end", () => {
    const lead = (label: string, m: number): Lead => ({ recession: { peak: "", start: `${label}-01`, trough: "", label }, months: m, result: "lead" })
    expect(troughSummary([lead("2008", -3), lead("2020", 5)], "2006-01")).toBe(
      "Its low came between 3 months before and 5 months after the end of 2 of the 2 recessions since its data starts in 2006.",
    )
  })

  it("says 'up to' when the nearest low fell in the end month, never '0 to'", () => {
    const lead = (label: string, m: number): Lead => ({ recession: { peak: "", start: `${label}-01`, trough: "", label }, months: m, result: "lead" })
    const since = "since its data starts in 2006."
    expect(troughSummary([lead("2008", -12), lead("2020", 0)], "2006-01")).toBe(`Its low came up to 12 months before the end of 2 of the 2 recessions ${since}`)
    expect(troughSummary([lead("2008", 0), lead("2020", 5)], "2006-01")).toBe(`Its low came up to 5 months after the end of 2 of the 2 recessions ${since}`)
    expect(troughSummary([lead("2008", 0), lead("2020", 0)], "2006-01")).toBe(`Its low came right at the end of 2 of the 2 recessions ${since}`)
  })

  it("says so when no low counts", () => {
    const none: Lead = { recession: { peak: "", start: "2020-03", trough: "", label: "2020" }, months: null, result: "no clear peak" }
    expect(troughSummary([none], "2006-01")).toBe("No clear low around any of the 1 recessions it covers.")
  })
})

describe("lipstick", () => {
  it("the share of spending rose in 3 of 3 recessions since 1992", async () => {
    const share = ratio(await load("RSHPCS"), await load("RSXFS"))
    expect(shareRose(share, recs)).toEqual({ rose: 3, total: 3 })
  })

  it("says, per recession since 1980, whether the share rose", async () => {
    const share = ratio(await load("RSHPCS"), await load("RSXFS"))
    expect(shareMoves(share, recs).map((m) => [m.recession.label, m.result])).toEqual([
      ["1980", "no data"],
      ["1981", "no data"],
      ["1990", "no data"],
      ["2001", "rose"],
      ["2008", "rose"],
      ["2020", "rose"],
    ])
  })
})

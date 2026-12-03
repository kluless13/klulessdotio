import { describe, expect, it } from "vitest"
import { defaultPreset, jumpPills, parseRange, presetsFor, rangeQuery, type Range } from "@/lib/indexes/range"
import type { Recession } from "@/lib/indexes/recessions"

const RV = ["1972-01", "2026-10"] as const
const SHORT = ["2019-11", "2026-10"] as const // 7 years

const rec = (start: string, trough: string, label: string, peak: string): Recession => ({ peak, start, trough, label })
const RECS: Recession[] = [
  rec("1981-08", "1982-11", "1981", "1981-07"),
  rec("1990-08", "1991-03", "1990", "1990-07"),
  rec("2001-04", "2001-11", "2001", "2001-03"),
  rec("2008-01", "2009-06", "2008", "2007-12"),
  rec("2020-03", "2020-04", "2020", "2020-02"),
]

describe("presets", () => {
  it("offers all four for a long series and defaults to 20 years", () => {
    expect(presetsFor(...RV)).toEqual(["5y", "10y", "20y", "all"])
    expect(defaultPreset(...RV)).toBe("20y")
  })

  it("offers only the presets a short series is longer than", () => {
    expect(presetsFor(...SHORT)).toEqual(["5y", "all"])
    expect(defaultPreset(...SHORT)).toBe("all")
  })
})

describe("parseRange", () => {
  it("gives the default with no params", () => {
    expect(parseRange({}, ...RV)).toEqual({ preset: "20y", from: "2006-11", to: "2026-10" })
    expect(parseRange({}, ...SHORT)).toEqual({ preset: "all", from: "2019-11", to: "2026-10" })
  })

  it("reads a preset the series offers", () => {
    expect(parseRange({ range: "10y" }, ...RV)).toEqual({ preset: "10y", from: "2016-11", to: "2026-10" })
    expect(parseRange({ range: "all" }, ...RV)).toEqual({ preset: "all", from: "1972-01", to: "2026-10" })
  })

  it("falls back when the preset is longer than the series", () => {
    expect(parseRange({ range: "20y" }, ...SHORT).preset).toBe("all")
  })

  it("rejects a custom range that runs backwards or past the data", () => {
    expect(parseRange({ range: "custom", from: "2030-01", to: "1999-01" }, ...RV).preset).toBe("20y")
    expect(parseRange({ range: "custom", from: "1960-01", to: "1999-01" }, ...RV).preset).toBe("20y")
    expect(parseRange({ range: "custom", from: "2000-01", to: "2030-01" }, ...RV).preset).toBe("20y")
  })

  it("rejects a custom range under 12 months", () => {
    expect(parseRange({ range: "custom", from: "2020-01", to: "2020-12" }, ...RV).preset).toBe("20y")
    expect(parseRange({ range: "custom", from: "2020-01", to: "2021-01" }, ...RV)).toEqual({ preset: "custom", from: "2020-01", to: "2021-01" })
  })

  it("rejects garbage", () => {
    for (const params of [
      { range: "lots" },
      { range: "custom" },
      { range: "custom", from: "2020-13", to: "2022-01" },
      { range: "custom", from: "2020-1", to: "2022-01" },
      { range: "custom", from: "<script>", to: "2022-01" },
      { range: "custom", from: "2020-01-01", to: "2022-01" },
    ]) {
      expect(parseRange(params, ...RV).preset).toBe("20y")
    }
  })
})

describe("rangeQuery", () => {
  it("is empty for the default and round-trips everything else", () => {
    expect(rangeQuery(parseRange({}, ...RV), defaultPreset(...RV))).toBe("")
    expect(rangeQuery(parseRange({ range: "10y" }, ...RV), defaultPreset(...RV))).toBe("?range=10y")
    const custom: Range = { preset: "custom", from: "2005-03", to: "2011-09" }
    const query = rangeQuery(custom, defaultPreset(...RV))
    expect(query).toBe("?range=custom&from=2005-03&to=2011-09")
    expect(parseRange(Object.fromEntries(new URLSearchParams(query)), ...RV)).toEqual(custom)
  })

  it("treats all as the default for a short series", () => {
    expect(rangeQuery(parseRange({}, ...SHORT), defaultPreset(...SHORT))).toBe("")
  })
})

describe("jumpPills", () => {
  it("frames 1990, 2001, 2008 and Covid two years either side", () => {
    expect(jumpPills(RECS, ...RV)).toEqual([
      { label: "1990", from: "1988-07", to: "1993-03" },
      { label: "2001", from: "1999-03", to: "2003-11" },
      { label: "2008", from: "2005-12", to: "2011-06" },
      { label: "Covid", from: "2018-02", to: "2022-04" },
    ])
  })

  it("skips recessions before the series starts and clips to its ends", () => {
    expect(jumpPills(RECS, "2000-01", "2021-01")).toEqual([
      { label: "2001", from: "2000-01", to: "2003-11" },
      { label: "2008", from: "2005-12", to: "2011-06" },
      { label: "Covid", from: "2018-02", to: "2021-01" },
    ])
    expect(jumpPills(RECS, ...SHORT).map((p) => p.label)).toEqual(["Covid"])
  })

  it("skips a recession the series ends inside", () => {
    expect(jumpPills(RECS, "2000-01", "2008-06").map((p) => p.label)).toEqual(["2001"])
  })
})

import { describe, expect, it } from "vitest"
import { downsampleWeekly, feWindow, lowPoint, monthsBetween, movesIn, shiftMonths, sliceWindow, stepPoints } from "@/lib/curve/front/window"
import { rangeChange } from "@/lib/curve/front/pricing"
import { chartNotes, lowLabel, moveLabel, placeLabels } from "@/lib/curve/front/annotations"
import { timeTicks } from "@/lib/curve/front/ticks"
import { validateRange } from "@/lib/curve/front/validate"
import { agoWord, expectRows, signedInt } from "@/lib/curve/front/expect"
import { oilShock, stirBars, todaySide } from "@/lib/curve/front/stir"
import type { Point } from "@/lib/curve/types"
import { fixtureSnapshot as s } from "./curve-fixture"

describe("window", () => {
  it("turns each range into from and to days", () => {
    expect(feWindow("ytd", "2026-11-25")).toEqual({ from: "2026-01-01", to: "2026-11-25" })
    expect(feWindow("3m", "2026-11-25")).toEqual({ from: "2026-08-25", to: "2026-11-25" })
    expect(feWindow("2y", "2026-11-25")).toEqual({ from: "2024-11-25", to: "2026-11-25" })
    expect(feWindow("10y", "2026-11-25")).toEqual({ from: "2016-11-25", to: "2026-11-25" })
    expect(feWindow({ from: "2025-01-02", to: "2025-06-30" }, "2026-11-25")).toEqual({ from: "2025-01-02", to: "2025-06-30" })
  })

  it("never runs a custom range past the as-of day", () => {
    expect(feWindow({ from: "2026-10-01", to: "2026-12-31" }, "2026-11-25")).toEqual({ from: "2026-10-01", to: "2026-11-25" })
  })

  it("shifts months and clamps the day to the month's end", () => {
    expect(shiftMonths("2026-05-31", -3)).toBe("2026-02-28")
    expect(shiftMonths("2024-03-31", -1)).toBe("2024-02-29")
    expect(shiftMonths("2026-01-15", -3)).toBe("2025-10-15")
  })

  it("slices points to the window, inclusive", () => {
    const pts: Point[] = [["2026-01-01", 1], ["2026-01-02", 2], ["2026-01-03", 3]]
    expect(sliceWindow(pts, { from: "2026-01-02", to: "2026-01-03" })).toEqual([["2026-01-02", 2], ["2026-01-03", 3]])
  })

  it("finds the first lowest point, or null", () => {
    expect(lowPoint([["a", 2], ["b", 1], ["c", 1]])).toEqual(["b", 1])
    expect(lowPoint([])).toBeNull()
  })

  it("keeps the Fed moves inside the window", () => {
    expect(movesIn(s.moves, { from: "2026-01-01", to: "2026-11-25" })).toEqual([{ day: "2026-09-16", bp: 25 }])
  })

  it("downsamples to one point a week but keeps the ends and the named days", () => {
    const tenY = sliceWindow(s.history.twoY, feWindow("10y", s.asof))
    const low = lowPoint(tenY)!
    const out = downsampleWeekly(tenY, new Set([low[0]]))
    expect(tenY.length).toBeGreaterThan(800)
    expect(out.length).toBeLessThan(600)
    expect(out[0]).toEqual(tenY[0])
    expect(out.at(-1)).toEqual(tenY.at(-1))
    expect(out).toContainEqual(low)
    expect(out.map((p) => p[0])).toEqual([...out.map((p) => p[0])].sort())
  })

  it("keeps only the changes of a step series", () => {
    const pts: Point[] = [["a", 1], ["b", 1], ["c", 1], ["d", 2], ["e", 2], ["f", 2]]
    expect(stepPoints(pts)).toEqual([["a", 1], ["c", 1], ["d", 2], ["f", 2]])
  })

  it("counts whole months", () => {
    expect(monthsBetween("2024-09-18", "2026-11-25")).toBe(26)
  })

  it("measures the 2Y and Fed moves across a window", () => {
    const w = feWindow("ytd", s.asof)
    const change = rangeChange(sliceWindow(s.history.twoY, w), sliceWindow(s.history.fedUpper, w), sliceWindow(s.history.fedLower, w))!
    expect(Math.round(change.twoY)).toBe(114)
    expect(Math.round(change.fed)).toBe(25)
    expect(rangeChange([], [], [])).toBeNull()
  })

  it("leaves short series alone", () => {
    const pts: Point[] = [["2026-01-01", 1], ["2026-01-02", 2]]
    expect(downsampleWeekly(pts, new Set())).toBe(pts)
  })
})

describe("annotations", () => {
  it("labels the low and the moves", () => {
    expect(lowLabel(["2026-02-27", 3.38], "2026-11-25")).toBe("27 Feb · 2Y low 3.38%")
    expect(lowLabel(["2020-08-04", 0.11], "2026-11-25")).toBe("4 Aug 2020 · 2Y low 0.11%")
    expect(moveLabel({ day: "2026-09-16", bp: 25 }, "2026-11-25")).toBe("16 Sep · Fed +25bp")
    expect(moveLabel({ day: "2024-09-18", bp: -50 }, "2026-11-25")).toBe("18 Sep 2024 · Fed −50bp")
  })

  it("lists the low first, then each move", () => {
    const notes = chartNotes([["2026-02-27", 3.38]], [{ day: "2026-09-16", bp: 25 }], "2026-11-25")
    expect(notes).toEqual([
      { day: "2026-02-27", kind: "low", text: "27 Feb · 2Y low 3.38%" },
      { day: "2026-09-16", kind: "move", text: "16 Sep · Fed +25bp" },
    ])
    expect(chartNotes([], [], "2026-11-25")).toEqual([])
  })
})

describe("placeLabels", () => {
  it("stacks close labels and flips one near the right edge", () => {
    const placed = placeLabels([{ x: 10, text: "aaaa" }, { x: 20, text: "bbbb" }, { x: 690, text: "cccc" }], 700)
    expect(placed).toEqual([{ row: 0, anchor: "start" }, { row: 1, anchor: "start" }, { row: 0, anchor: "end" }])
  })

  it("lets an earlier label win a row", () => {
    const placed = placeLabels([{ x: 300, text: "low" }, { x: 296, text: "a move" }, { x: 10, text: "early" }], 700, 1)
    expect(placed).toEqual([{ row: 0, anchor: "start" }, null, { row: 0, anchor: "start" }])
  })

  it("drops a label when every row is taken", () => {
    const labels = [0, 1, 2, 3].map((i) => ({ x: 10 + i, text: "a long label" }))
    expect(placeLabels(labels, 700, 3)[3]).toBeNull()
  })
})

describe("ticks", () => {
  it("uses months for a year and years for a decade", () => {
    expect(timeTicks("2026-01-01", "2026-11-25").map((t) => t.label)).toEqual(["Jan", "Mar", "May", "Jul", "Sep", "Nov"])
    expect(timeTicks("2016-11-25", "2026-11-25").map((t) => t.label)).toEqual(["2018", "2020", "2022", "2024", "2026"])
    expect(timeTicks("2026-08-25", "2026-11-25").map((t) => t.day)).toEqual(["2026-09-01", "2026-10-01", "2026-11-01"])
  })
})

describe("validateRange", () => {
  const first = "2014-01-02"
  const last = "2026-11-25"
  it("accepts a forward range inside history", () => {
    expect(validateRange("2024-09-18", "2026-11-25", first, last)).toBeNull()
  })
  it("names the one thing that is wrong", () => {
    expect(validateRange("2024-9-18", "2026-11-25", first, last)).toBe("Use dates written as YYYY-MM-DD.")
    expect(validateRange("2026-02-31", "2026-11-25", first, last)).toBe("Use dates written as YYYY-MM-DD.")
    expect(validateRange("2026-06-01", "2026-06-01", first, last)).toBe("Pick a from date before the to date.")
    expect(validateRange("2010-01-04", "2026-11-25", first, last)).toBe("Pick dates from 2 Jan 2014 to 25 Nov 2026.")
    expect(validateRange("2024-01-02", "2026-12-01", first, last)).toBe("Pick dates from 2 Jan 2014 to 25 Nov 2026.")
  })
})

describe("expectations table", () => {
  it("formats signed whole numbers with a real minus", () => {
    expect(signedInt(31.99)).toBe("+32")
    expect(signedInt(-4.6)).toBe("−5")
    expect(signedInt(0.2)).toBe("0")
  })

  it("reads year 2 a year ago, then and now", () => {
    expect(expectRows(s.expectations!, s.asof)).toEqual([
      { label: "1 year ago", vsFed: "−61bp", moves: "~2 cuts", now: false },
      { label: "26 Aug", vsFed: "+74bp", moves: "~3 hikes", now: false },
      { label: "Now", vsFed: "+79bp", moves: "~3 hikes", now: true },
    ])
  })

  it("gives the year-ago chart label and the table row the same word at the threshold", () => {
    const withY2 = (vsFed: number) => ({ ...s.expectations!, yearAgo: { ...s.expectations!.yearAgo!, path: s.expectations!.yearAgo!.path.map((p) => (p.key === "y2" ? { ...p, vsFed } : p)) } })
    const row = (vsFed: number) => expectRows(withY2(vsFed), s.asof)[0]
    expect(agoWord(withY2(-12.5).yearAgo.path)).toBe("cuts priced")
    expect(row(-12.5).moves).toBe("~1 cut")
    expect(agoWord(withY2(12.5).yearAgo.path)).toBe("hikes priced")
    expect(row(12.5).moves).toBe("~1 hike")
    expect(agoWord(withY2(-12.4).yearAgo.path)).toBe("no change priced")
    expect(row(-12.4).moves).toBe("No change")
  })

  it("has no year-ago word when year 2 is missing", () => {
    expect(agoWord(s.expectations!.yearAgo!.path.filter((p) => p.key !== "y2"))).toBeNull()
  })

  it("drops a row with no path", () => {
    const rows = expectRows({ ...s.expectations!, yearAgo: null, then: null }, s.asof)
    expect(rows.map((r) => r.label)).toEqual(["Now"])
  })
})

describe("stir", () => {
  it("gives every month a bar, with unknown months marked", () => {
    const bars = stirBars(s.stir!)
    expect(bars.length).toBe(s.stir!.length)
    expect(bars.filter((b) => b.kind === "unknown").length).toBe(s.stir!.filter((r) => r.delivered === null).length)
  })

  it("reads the oil shock walkthrough from history", () => {
    expect(oilShock(s)).toMatchObject({
      entry: "27 Feb: 2Y 3.38%, Fed 3.63%. Cuts priced.",
      riseBp: 154,
      pnl: "+$293k",
      fedBp: 25,
    })
    expect(oilShock(s)!.entryBp).toBeCloseTo(-24.5, 6)
  })

  it("hides the walkthrough before the shock is in history", () => {
    const early = { ...s, history: { ...s.history, twoY: s.history.twoY.filter(([d]) => d < "2026-01-01") } }
    expect(oilShock(early)).toBeNull()
  })

  it("says which side today's pricing is on, against the walkthrough's entry", () => {
    expect(todaySide(80, -24.5)).toEqual({ title: "Today it's the other side", text: "About 3 hikes are priced. If you expect fewer, buying the 2Y is the trade." })
    expect(todaySide(-60, -24.5)).toEqual({ title: "Today", text: "About 2 cuts are priced. If you expect fewer, selling the 2Y is the trade." })
    expect(todaySide(5, -24.5)).toEqual({ title: "Today", text: "No change is priced. A view either way is the trade." })
    expect(todaySide(80, 30).title).toBe("Today")
    expect(todaySide(-37.5, 30).text).toBe("About 2 cuts are priced. If you expect fewer, selling the 2Y is the trade.")
  })
})

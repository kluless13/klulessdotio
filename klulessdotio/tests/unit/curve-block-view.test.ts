import { describe, expect, it } from "vitest"
import { anyForward, describeBlock, spanText, spotAt, splitPreview, tooltipText, yearPercentile } from "@/lib/curve/blockView"
import { monthGrid, monthTitle, shiftMonth } from "@/lib/curve/calendar"
import { blocks } from "@/lib/curve/math"
import { CUT_RANGE, MAX_CUT, MIN_CUT, chipCuts, parseTenor, presetCuts, withCut } from "@/lib/curve/tenor"
import { parseQuery } from "@/lib/curve/query"
import { fixtureSnapshot } from "./curve-fixture"

const curve = fixtureSnapshot.curve

describe("block wording", () => {
  it("names the span in years, or months inside the first year", () => {
    expect(spanText({ from: 5, to: 10 })).toBe("Years 5 to 10")
    expect(spanText({ from: 0.5, to: 1 })).toBe("Months 6 to 12")
    expect(spanText({ from: 1, to: 1.5 })).toBe("Years 1 to 1.5")
  })

  it("says what the block locks in", () => {
    expect(describeBlock({ from: 0, to: 1 })).toBe("The 1-year rate the market locks in today, for a loan that starts today.")
    expect(describeBlock({ from: 0.25, to: 0.5 })).toBe("The 3-month rate the market locks in today, for a loan that starts in month 3.")
  })

  it("builds the tooltip from the two spot rates", () => {
    const spot = spotAt(curve, false)
    expect(tooltipText({ from: 10, to: 20 }, spot)).toBe("Years 10 to 20. Built from the 10Y at 4.85% and the 20Y at 5.28%.")
    expect(tooltipText({ from: 0, to: 1 }, spot)).toBe("Years 0 to 1. The 1Y spot rate, 4.56%.")
  })
})

describe("cuts", () => {
  it("previews a split and refuses a cut on an existing edge", () => {
    const preview = splitPreview(curve, [1, 2, 5, 10, 30], 7)
    expect(preview?.split.name).toBe("5Y5Y")
    expect(preview?.parts.map((b) => b.name)).toEqual(["5Y2Y", "7Y3Y"])
    expect(splitPreview(curve, [1, 2, 5, 10, 30], 5)).toBeNull()
  })

  it("shares one pair of bounds between the picker, its copy and the URL", () => {
    expect(CUT_RANGE).toBe("1M to 29Y")
    expect(parseTenor("40")).toEqual({ ok: false, error: `Pick a tenor from ${CUT_RANGE}.` })
    expect(parseQuery({ cut: `${MIN_CUT},${MAX_CUT},${MAX_CUT + 1}` }, "2026-11-25").cuts).toEqual([MIN_CUT, MAX_CUT])
  })

  it("maps presets to cuts and keeps chips sorted", () => {
    expect(presetCuts("custom", []).cuts).toEqual([1, 2, 5, 10, 30])
    expect(presetCuts("yearly", []).smooth).toBe(true)
    expect(chipCuts("custom", [1, 7])).toEqual([1, 7])
    expect(withCut([1, 2, 10], 5)).toEqual([1, 2, 5, 10])
    expect(withCut([1, 2], 2)).toEqual([1, 2])
  })

  it("ranks a block within a year of curves and gives up on none", () => {
    const block = blocks(curve, [1, 2, 5, 10, 30])[3]
    expect(Math.round(yearPercentile(fixtureSnapshot.history.curves, [1, 2, 5, 10, 30], false, block)!)).toBe(77)
    expect(yearPercentile([], [1, 30], false, block)).toBeNull()
  })

  it("prices any forward and stops it at 30 years", () => {
    expect(anyForward(curve, 2, 3).name).toBe("2Y3Y")
    expect(anyForward(curve, 25, 10).name).toBe("25Y5Y")
    expect(anyForward(curve, 0, 1).rate).toBeCloseTo(4.56, 6)
  })
})

describe("calendar", () => {
  it("lays November 2026 out Monday first", () => {
    const weeks = monthGrid({ year: 2026, month: 11 })
    expect(weeks[0]).toEqual([null, null, null, null, null, null, "2026-11-01"])
    expect(weeks.at(-1)![0]).toBe("2026-11-30")
    expect(weeks.every((w) => w.length === 7)).toBe(true)
  })

  it("steps across years", () => {
    expect(monthTitle(shiftMonth({ year: 2026, month: 1 }, -1))).toBe("December 2025")
    expect(shiftMonth({ year: 2026, month: 12 }, 1)).toEqual({ year: 2027, month: 1 })
  })
})

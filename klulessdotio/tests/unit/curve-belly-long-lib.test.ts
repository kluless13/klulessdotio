import { describe, expect, it } from "vitest"
import { formulaText } from "@/lib/curve/belly/formula"
import { pullShares } from "@/lib/curve/belly/pull"
import { tradeNote } from "@/lib/curve/belly/trade"
import { splitWidths } from "@/lib/curve/long/split"
import { shadeLabel, shadeSpan, tpWindow } from "@/lib/curve/long/window"
import { fixtureSnapshot as s } from "./curve-fixture"

describe("belly helpers", () => {
  it("writes the formula with a real minus and ×", () => {
    expect(formulaText(s.belly)).toBe("2 × 4.65 − 4.61 − 4.85 = −0.16")
    expect(formulaText({ ...s.belly, y5: 5, y2: 4, y10: 4, fly: 200 })).toBe("2 × 5.00 − 4.00 − 4.00 = 2.00")
    expect(formulaText({ ...s.belly, y2: NaN })).toBeNull()
  })

  it("rounds the pull to shares that add to 100", () => {
    expect(pullShares({ front: 67.36, long: 32.64 })).toEqual({ front: 67, long: 33 })
    expect(pullShares({ front: 50.5, long: 49.5 })).toEqual({ front: 51, long: 49 })
    expect(pullShares(null)).toBeNull()
    expect(pullShares({ front: NaN, long: 1 })).toBeNull()
  })

  it("builds the trade note from the label", () => {
    expect(tradeNote("Rich")?.text).toMatch(/sell the 5Y, buy the 2Y and 10Y/i)
    expect(tradeNote("Cheap")?.text).toMatch(/buy the 5Y, sell the 2Y and 10Y/i)
    expect(tradeNote("Usual")?.text).toMatch(/usual range/)
    expect(tradeNote("")).toBeNull()
  })
})

describe("long end helpers", () => {
  it("shares the bar by real and breakeven, and hides it when they can't", () => {
    expect(splitWidths({ real: 2.73, breakeven: 2.12 })?.real).toBeCloseTo(56.29, 1)
    expect(splitWidths({ real: -0.5, breakeven: 2 })).toBeNull()
    expect(splitWidths(null)).toBeNull()
  })

  it("starts the window two months before the fixed example or at the compare day, whichever is earlier", () => {
    expect(tpWindow("2026-08-26", "2026-11-25")).toEqual({ from: "2024-07-17", to: "2026-11-25" })
    expect(tpWindow("2020-01-02", "2026-11-25").from).toBe("2020-01-02")
  })

  it("never starts the window before the first term premium point", () => {
    expect(tpWindow("2020-01-02", "2026-11-25", "2024-07-01")).toEqual({ from: "2024-07-01", to: "2026-11-25" })
    expect(tpWindow("2026-08-26", "2026-11-25", "2024-07-01").from).toBe("2024-07-17")
    expect(tpWindow("2020-01-02", "2026-11-25", null).from).toBe("2020-01-02")
  })

  it("clips the shaded example to the window", () => {
    expect(shadeSpan({ from: "2024-07-17", to: "2026-11-25" })).toEqual({ from: "2024-09-17", to: "2025-01-14" })
    expect(shadeSpan({ from: "2024-07-17", to: "2024-11-01" })).toEqual({ from: "2024-09-17", to: "2024-11-01" })
    expect(shadeSpan({ from: "2025-02-01", to: "2026-11-25" })).toBeNull()
  })

  it("labels the shade from the example's Fed move", () => {
    expect(shadeLabel(s.steepenerRef)).toBe("Fed cuts 100bp")
    expect(shadeLabel(null)).toBeNull()
  })
})

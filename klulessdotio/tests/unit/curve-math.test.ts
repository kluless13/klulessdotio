import { describe, expect, it } from "vitest"
import {
  asOf, blockName, blocks, forward, hysteresis, labelHistory, moveClass, movesLabel,
  ols2, percentileRank, pchipSpot, spotLinear, TENOR_YEARS, type Tenor,
} from "@/lib/curve/math"

const curve: Record<Tenor, number> = {
  "1M": 4.27, "3M": 4.34, "6M": 4.44, "1Y": 4.56, "2Y": 4.61, "3Y": 4.64,
  "5Y": 4.65, "7Y": 4.74, "10Y": 4.85, "20Y": 5.28, "30Y": 5.24,
}
const r2 = (n: number) => Math.round(n * 100) / 100

describe("asOf", () => {
  const s = new Map([["2026-11-20", 1], ["2026-11-24", 2], ["2026-11-25", 3]])
  it("returns the latest value on or before the day", () => {
    expect(asOf(s, "2026-11-25")).toBe(3)
    expect(asOf(s, "2026-11-23")).toBe(1)
  })
  it("returns null when nothing is on or before, or empty", () => {
    expect(asOf(s, "2026-11-01")).toBeNull()
    expect(asOf(new Map(), "2026-11-25")).toBeNull()
  })
})

describe("forward", () => {
  it("chains 5Y and 10Y into a 5Y5Y", () => expect(r2(forward(4.65, 5, 4.85, 10))).toBe(5.05))
  it("returns the spot when a is 0", () => expect(forward(0, 0, 4.56, 1)).toBe(4.56))
})

describe("blockName", () => {
  it("names blocks", () => {
    expect(blockName(0, 1)).toBe("1Y")
    expect(blockName(1, 2)).toBe("1Y1Y")
    expect(blockName(5, 10)).toBe("5Y5Y")
    expect(blockName(1 / 12, 0.25)).toBe("1M2M")
    expect(blockName(10, 30)).toBe("10Y20Y")
    expect(blockName(0, 1.5)).toBe("1.5Y")
  })
})

describe("blocks", () => {
  it("builds the classic blocks", () => {
    const b = blocks(curve, [1, 2, 5, 10, 30])
    expect(b.map((x) => r2(x.rate))).toEqual([4.56, 4.66, 4.68, 5.05, 5.44])
    expect(b.map((x) => x.name)).toEqual(["1Y", "1Y1Y", "2Y3Y", "5Y5Y", "10Y20Y"])
    expect(b.map((x) => x.segment)).toEqual(["front", "front", "belly", "belly", "long"])
  })
  it("a cut at 7 splits the 5Y5Y", () => {
    const b = blocks(curve, [1, 2, 5, 7, 10, 30])
    const get = (n: string) => b.find((x) => x.name === n)
    expect(r2(get("5Y2Y")!.rate)).toBe(4.97)
    expect(r2(get("7Y3Y")!.rate)).toBe(5.11)
  })
  it("yearly smooth has no saw-teeth and peaks at 15Y1Y", () => {
    const cuts = Array.from({ length: 30 }, (_, i) => i + 1)
    const b = blocks(curve, cuts, true)
    const top = b.reduce((m, x) => (x.rate > m.rate ? x : m))
    expect(top.name).toBe("15Y1Y")
    expect(Math.abs(top.rate - 5.95)).toBeLessThanOrEqual(0.01)
    for (let i = 1; i < b.length; i++) expect(Math.abs(b[i].rate - b[i - 1].rate)).toBeLessThanOrEqual(0.3)
  })
  it("every tenor uses all 11 maturities", () => {
    const cuts = Object.values(TENOR_YEARS)
    expect(blocks(curve, cuts)).toHaveLength(11)
  })
})

describe("spot curves", () => {
  it("linear interpolates and clamps", () => {
    expect(spotLinear(curve, 1)).toBeCloseTo(0.0456, 6)
    expect(spotLinear(curve, 1.5)).toBeCloseTo(0.04585, 6)
    expect(spotLinear(curve, 40)).toBeCloseTo(0.0524, 6)
    expect(spotLinear(curve, 0)).toBeCloseTo(0.0427, 6)
  })
  it("pchip passes through the knots", () => {
    const f = pchipSpot(curve)
    expect(f(10)).toBeCloseTo(0.0485, 6)
    expect(f(30)).toBeCloseTo(0.0524, 6)
  })
})

describe("percentileRank and hysteresis", () => {
  it("is the share at or below x", () => {
    expect(percentileRank([1, 2, 3, 4], 3)).toBe(75)
  })
  it("holds labels between thresholds", () => {
    expect(hysteresis("Usual", 84, "Stretched", "Low")).toBe("Usual")
    expect(hysteresis("Stretched", 84, "Stretched", "Low")).toBe("Stretched")
    expect(hysteresis("Stretched", 74, "Stretched", "Low")).toBe("Usual")
    expect(hysteresis("Usual", 85, "Stretched", "Low")).toBe("Stretched")
    expect(hysteresis("Usual", 15, "Stretched", "Low")).toBe("Low")
    expect(hysteresis("Low", 20, "Stretched", "Low")).toBe("Low")
    expect(hysteresis("Low", 26, "Stretched", "Low")).toBe("Usual")
  })
})

describe("labelHistory", () => {
  it("records label changes with value and percentile", () => {
    const pts: [string, number][] = [["d1", 1], ["d2", 2], ["d3", 3], ["d4", 4], ["d5", 5], ["d6", 6], ["d7", 7], ["d8", 8], ["d9", 9], ["d10", 10]]
    const h = labelHistory(pts, "Stretched", "Low")
    expect(h.label).toBe("Stretched")
    expect(h.changes.length).toBeGreaterThan(0)
    expect(h.changes[h.changes.length - 1]).toMatchObject({ to: "Stretched", value: 9, pct: 90 })
    expect(labelHistory([], "a", "b")).toEqual({ label: "Usual", changes: [] })
  })
})

describe("movesLabel and moveClass", () => {
  it("labels moves", () => {
    expect(movesLabel(81)).toBe("~3 hikes")
    expect(movesLabel(-61)).toBe("~2 cuts")
    expect(movesLabel(8)).toBe("No change")
    expect(movesLabel(25)).toBe("~1 hike")
    expect(movesLabel(-25)).toBe("~1 cut")
    expect(movesLabel(37.5)).toBe("~2 hikes")
    expect(movesLabel(-37.5)).toBe("~2 cuts")
    expect(movesLabel(12.5)).toBe("~1 hike")
    expect(movesLabel(-12.5)).toBe("~1 cut")
    expect(movesLabel(-12.4)).toBe("No change")
  })
  it("classifies curve moves", () => {
    expect(moveClass(42, 6)).toBe("Bear flattener")
    expect(moveClass(-19, -17)).toBe("Parallel fall")
    expect(moveClass(20, 22)).toBe("Parallel rise")
    expect(moveClass(-55, 105)).toBe("Steepening twist")
    expect(moveClass(55, -10)).toBe("Flattening twist")
    expect(moveClass(5, 40)).toBe("Bear steepener")
    expect(moveClass(-40, -5)).toBe("Bull steepener")
    expect(moveClass(-5, -40)).toBe("Bull flattener")
  })
})

describe("ols2", () => {
  it("recovers coefficients and shares", () => {
    const x1 = [1, 2, 3, 4, 5, 6, 7, 8]
    const x2 = [2, 1, 4, 3, 6, 5, 8, 9]
    const y = x1.map((v, i) => 0.6 * v + 0.2 * x2[i] + 1)
    const r = ols2(x1, x2, y)
    expect(r.b1).toBeCloseTo(0.6, 6)
    expect(r.b2).toBeCloseTo(0.2, 6)
    expect(r.share1 + r.share2).toBeCloseTo(1, 9)
    expect(r.share1).toBeGreaterThan(r.share2)
  })
})

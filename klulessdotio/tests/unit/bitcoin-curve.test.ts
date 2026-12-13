import { describe, expect, it } from "vitest"
import { mod, modInverse, modPow } from "@/lib/bitcoin/modular"
import { clockXY, polarXY } from "@/lib/bitcoin/polar"
import { TOY, addPoints, multiplyTrace, toyPoints } from "@/lib/bitcoin/toy-curve"

const last = (k: number) => multiplyTrace(k)[multiplyTrace(k).length - 1].point

describe("the toy curve y² = x³ + 7 over 67", () => {
  it("has 78 affine points plus infinity, so the group order is 79", () => {
    expect(toyPoints()).toHaveLength(78)
    expect(TOY.order).toBe(79)
    for (const { x, y } of toyPoints()) expect(mod(y * y - (x ** 3 + 7), 67)).toBe(0)
  })

  it("79G is infinity and every point generates the whole group", () => {
    expect(last(79)).toBeNull()
    const seen = new Set(Array.from({ length: 78 }, (_, i) => JSON.stringify(last(i + 1))))
    expect(seen.size).toBe(78)
  })

  it("traces k = 29 as 1,2,3,6,7,14,28,29 and lands on (63,12)", () => {
    const t = multiplyTrace(29)
    expect(t.map((h) => h.k)).toEqual([1, 2, 3, 6, 7, 14, 28, 29])
    expect(t.map((h) => h.op)).toEqual(["start", "double", "add", "double", "add", "double", "double", "add"])
    expect(t.map((h) => h.point)).toEqual([
      { x: 2, y: 22 },
      { x: 52, y: 7 },
      { x: 62, y: 63 },
      { x: 11, y: 20 },
      { x: 16, y: 63 },
      { x: 5, y: 20 },
      { x: 49, y: 65 },
      { x: 63, y: 12 },
    ])
  })

  it("knows 13G and 42G", () => {
    expect(last(13)).toEqual({ x: 55, y: 17 })
    expect(last(42)).toEqual({ x: 30, y: 26 })
  })

  it("adds a point to its mirror to get infinity, and infinity is the identity", () => {
    expect(addPoints({ x: 2, y: 22 }, { x: 2, y: 45 })).toBeNull()
    expect(addPoints(null, { x: 2, y: 22 })).toEqual({ x: 2, y: 22 })
    expect(addPoints({ x: 2, y: 22 }, null)).toEqual({ x: 2, y: 22 })
  })

  it("refuses keys outside 1 to 79", () => {
    expect(() => multiplyTrace(0)).toThrow()
    expect(() => multiplyTrace(80)).toThrow()
  })
})

describe("modular arithmetic", () => {
  it("does clock sums and inverses mod 13", () => {
    expect(mod(9 + 7, 13)).toBe(3)
    expect(mod(-1, 13)).toBe(12)
    expect(mod(modInverse(5, 13) * 5, 13)).toBe(1)
    expect(modPow(3, 4, 13)).toBe(3)
    expect(() => modInverse(0, 13)).toThrow()
  })
})

describe("polar placement", () => {
  it("puts mirror points on the same spoke, x = 0 at the top", () => {
    const a = polarXY({ x: 2, y: 22 }, 480, 100, 220)
    const b = polarXY({ x: 2, y: 45 }, 480, 100, 220)
    expect(Math.atan2(a.cy - 240, a.cx - 240)).toBeCloseTo(Math.atan2(b.cy - 240, b.cx - 240))
    const top = polarXY({ x: 0, y: 66 }, 480, 100, 220)
    expect(top.cx).toBeCloseTo(240)
    expect(top.cy).toBeCloseTo(20)
  })

  it("puts clock hour 0 at the top and goes clockwise", () => {
    const zero = clockXY(0, 13, 200, 80)
    expect(zero.cx).toBeCloseTo(100)
    expect(zero.cy).toBeCloseTo(20)
    expect(clockXY(3, 13, 200, 80).cx).toBeGreaterThan(100)
  })
})

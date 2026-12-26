import { describe, expect, it } from "vitest"
import { nextFlight } from "@/components/amy/ShootingStar"

/** A repeatable stand-in for Math.random (mulberry32) */
function seeded(seed: number): () => number {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const flights = Array.from({ length: 400 }, (_, i) => nextFlight(seeded(i + 1)))

describe("nextFlight", () => {
  it("falls downward, never climbing up the sky", () => {
    for (const f of flights) {
      expect(f.angle).toBeGreaterThanOrEqual(15)
      expect(f.angle).toBeLessThanOrEqual(165)
    }
  })

  it("streaks both ways across the sky, from many starting points", () => {
    expect(flights.some((f) => f.angle < 90)).toBe(true)
    expect(flights.some((f) => f.angle > 90)).toBe(true)
    const lefts = new Set(flights.map((f) => Math.round(f.leftPct / 10)))
    const tops = new Set(flights.map((f) => Math.round(f.topPct / 10)))
    expect(lefts.size).toBeGreaterThanOrEqual(6)
    expect(tops.size).toBeGreaterThanOrEqual(4)
  })

  it("starts on the side it falls away from, so it crosses the screen instead of leaving it", () => {
    for (const f of flights) {
      if (f.angle < 80) expect(f.leftPct).toBeLessThanOrEqual(65)
      if (f.angle > 100) expect(f.leftPct).toBeGreaterThanOrEqual(35)
      expect(f.topPct).toBeGreaterThanOrEqual(2)
      expect(f.topPct).toBeLessThanOrEqual(50)
    }
  })

  it("varies in length, thickness, speed, brightness and colour", () => {
    const spread = (pick: (f: (typeof flights)[number]) => number) => {
      const values = flights.map(pick)
      return Math.max(...values) - Math.min(...values)
    }
    expect(spread((f) => f.tail)).toBeGreaterThan(100)
    expect(spread((f) => f.thickness)).toBeGreaterThan(0.8)
    expect(spread((f) => f.durationMs)).toBeGreaterThan(500)
    expect(spread((f) => f.brightness)).toBeGreaterThan(0.3)
    expect(new Set(flights.map((f) => f.tint)).size).toBeGreaterThanOrEqual(3)
  })

  it("waits a few to a dozen or so seconds between stars", () => {
    for (const f of flights) {
      expect(f.gapMs).toBeGreaterThanOrEqual(5000)
      expect(f.gapMs).toBeLessThanOrEqual(14000)
    }
  })
})

import { afterEach, describe, expect, it, vi } from "vitest"
import {
  ORB_SIZE,
  TIMING,
  arcPoints,
  centerOf,
  controlPoint,
  easeInOutSine,
  flightDuration,
  flightTarget,
  orbKeyframes,
  toggleIntent,
  trailKeyframes,
} from "@/components/amy/cart/flight-path"
import { beginFlight, cancelFlight, endFlight, getFlying, isFlying, onLand } from "@/components/amy/cart/in-flight"

const button = { left: 100, top: 600, width: 48, height: 48 }
const bag = { left: 900, top: 24, width: 50, height: 50 }

function parse(transform: string): { x: number; y: number; scale: number } {
  const match = /translate\((-?[\d.]+)px, (-?[\d.]+)px\) scale\(([\d.]+)\)/.exec(transform)
  if (!match) throw new Error(`Unexpected transform: ${transform}`)
  return { x: Number(match[1]), y: Number(match[2]), scale: Number(match[3]) }
}

describe("add or remove", () => {
  it("adds when the item isn't in the bag and takes it out when it is", () => {
    expect(toggleIntent(false)).toBe("add")
    expect(toggleIntent(true)).toBe("remove")
  })
})

describe("the orb's arc", () => {
  const from = centerOf(button)
  const to = centerOf(bag)

  it("starts at the button's centre and ends at the bag's centre", () => {
    const points = arcPoints(from, to)
    expect(from).toEqual({ x: 124, y: 624 })
    expect(points[0]).toEqual(from)
    expect(points[points.length - 1].x).toBeCloseTo(to.x)
    expect(points[points.length - 1].y).toBeCloseTo(to.y)
  })

  it("bows upward, above both ends, rather than going in a straight line", () => {
    const c = controlPoint(from, to)
    expect(c.y).toBeLessThan(Math.min(from.y, to.y))
    expect(c.x).toBe((from.x + to.x) / 2)
    const points = arcPoints(from, to, 20)
    const mid = points[10]
    const straightY = (from.y + to.y) / 2
    expect(mid.y).toBeLessThan(straightY)
  })

  it("eases gently at both ends", () => {
    expect(easeInOutSine(0)).toBe(0)
    expect(easeInOutSine(1)).toBe(1)
    expect(easeInOutSine(0.5)).toBeCloseTo(0.5)
    const points = arcPoints(from, to, 24)
    const step = (i: number) => Math.hypot(points[i + 1].x - points[i].x, points[i + 1].y - points[i].y)
    expect(step(0)).toBeLessThan(step(11))
    expect(step(23)).toBeLessThan(step(11))
  })

  it("takes longer for longer trips, within limits", () => {
    const near = flightDuration({ x: 0, y: 0 }, { x: 10, y: 0 })
    const far = flightDuration({ x: 0, y: 0 }, { x: 5000, y: 0 })
    const mid = flightDuration(from, to)
    expect(near).toBe(TIMING.flightMinMs)
    expect(far).toBe(TIMING.flightMaxMs)
    expect(mid).toBeGreaterThan(near)
    expect(mid).toBeLessThan(far)
  })
})

describe("keyframes", () => {
  const points = arcPoints(centerOf(button), centerOf(bag))

  it("centres the orb on each point, fades it in, shrinks it, and sinks it into the bag", () => {
    const frames = orbKeyframes(points)
    expect(frames).toHaveLength(points.length)
    expect(frames[0].offset).toBe(0)
    expect(frames[frames.length - 1].offset).toBe(1)
    expect(frames[0].opacity).toBe(0)
    expect(frames[frames.length - 1].opacity).toBe(0)
    expect(Math.max(...frames.map((f) => f.opacity))).toBe(1)
    const first = parse(frames[0].transform)
    expect(first.x).toBe(124 - ORB_SIZE / 2)
    expect(first.y).toBe(624 - ORB_SIZE / 2)
    expect(first.scale).toBe(1)
    const end = parse(frames[frames.length - 1].transform)
    expect(end.scale).toBeLessThan(0.5)
    expect(end.x).toBeCloseTo(925 - ORB_SIZE / 2, 0)
  })

  it("lets the trailing sparkles fade out well before the orb lands", () => {
    const frames = trailKeyframes(points, 0)
    expect(frames[0].opacity).toBe(0)
    expect(Math.max(...frames.map((f) => f.opacity))).toBeLessThanOrEqual(0.85)
    const late = frames.filter((f) => f.offset >= 0.7)
    expect(late.every((f) => f.opacity === 0)).toBe(true)
    expect(frames[5].transform).toContain("rotate(")
  })
})

describe("where to fly", () => {
  const viewport = { width: 1280, height: 800 }

  it("lands on the bag when it's on screen", () => {
    expect(flightTarget(bag, viewport)).toEqual({ x: 925, y: 49 })
  })

  it("flies up and out past the top edge when the header has scrolled away", () => {
    expect(flightTarget({ ...bag, top: -400 }, viewport)).toEqual({ x: 925, y: -ORB_SIZE * 2 })
  })

  it("skips the flight when the bag is hidden, half cut off, or off to the side", () => {
    expect(flightTarget({ ...bag, width: 0, height: 0 }, viewport)).toBeNull()
    expect(flightTarget({ ...bag, top: -20 }, viewport)).toBeNull()
    expect(flightTarget({ ...bag, left: 1400 }, viewport)).toBeNull()
  })
})

describe("timings", () => {
  it("lets the orb leave just after the squish, and keeps the whole add under a second", () => {
    expect(TIMING.launchDelayMs).toBeLessThan(TIMING.pressMs)
    expect(TIMING.launchDelayMs + TIMING.flightMaxMs + TIMING.bumpMs).toBeLessThan(1100)
    expect(TIMING.removeReleaseMs).toBeLessThan(TIMING.releaseMs)
    expect(TIMING.toggleGuardMs).toBeGreaterThan(TIMING.pressMs)
  })
})

describe("items in flight", () => {
  afterEach(() => {
    getFlying().forEach((key) => cancelFlight(key))
    vi.useRealTimers()
  })

  it("holds an item while its orb flies and tells listeners when it lands", () => {
    const landed: string[] = []
    const stop = onLand((key) => landed.push(key))
    beginFlight("guide:aries", 600, () => undefined)
    expect(isFlying("guide:aries")).toBe(true)
    endFlight("guide:aries", true)
    expect(isFlying("guide:aries")).toBe(false)
    expect(landed).toEqual(["guide:aries"])
    endFlight("guide:aries", true)
    expect(landed).toEqual(["guide:aries"])
    stop()
  })

  it("calls a flight off without a landing and tidies it away", () => {
    const landed: string[] = []
    const stop = onLand((key) => landed.push(key))
    const tidy = vi.fn()
    beginFlight("guide:leo", 600, tidy)
    cancelFlight("guide:leo")
    expect(tidy).toHaveBeenCalledOnce()
    expect(isFlying("guide:leo")).toBe(false)
    expect(landed).toEqual([])
    stop()
  })

  it("replaces an earlier flight of the same item", () => {
    const first = vi.fn()
    beginFlight("guide:leo", 600, first)
    beginFlight("guide:leo", 600, () => undefined)
    expect(first).toHaveBeenCalledOnce()
    expect(isFlying("guide:leo")).toBe(true)
  })

  it("lets go of a stuck flight after a safety margin", () => {
    vi.useFakeTimers()
    const landed: string[] = []
    const stop = onLand((key) => landed.push(key))
    beginFlight("reading:love", 500, () => undefined)
    vi.advanceTimersByTime(1499)
    expect(isFlying("reading:love")).toBe(true)
    vi.advanceTimersByTime(2)
    expect(isFlying("reading:love")).toBe(false)
    expect(landed).toEqual(["reading:love"])
    stop()
  })
})

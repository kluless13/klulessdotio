/**
 * Pure maths and timings for the add-to-bag flight: a small glowing orb leaves the button and arcs
 * into the header bag. No DOM here, so all of it can be unit tested.
 */

export type Box = { left: number; top: number; width: number; height: number }
export type Point = { x: number; y: number }
export type Keyframe = { transform: string; opacity: number; offset: number }

/** Every timing in one place. The CSS reads the launch delay from a custom property set by AddToBag. */
export const TIMING = Object.freeze({
  /** The press squish (CSS :active) */
  pressMs: 90,
  /** The button springs back from the squish */
  releaseMs: 340,
  /** The quieter spring back when removing */
  removeReleaseMs: 200,
  /** The orb leaves, and the icon morph starts, this long after the click */
  launchDelayMs: 70,
  /** Shortest and longest flight; longer trips take a little longer */
  flightMinMs: 460,
  flightMaxMs: 680,
  /** The header bag's bump when the orb lands */
  bumpMs: 300,
  /** Clicks closer together than this are one click (a double-click doesn't add then remove) */
  toggleGuardMs: 250,
  /** Gap between each trailing sparkle */
  trailGapMs: 45,
})

export const ORB_SIZE = 10
export const TRAIL_SIZES = Object.freeze([6, 5, 4])
const STEPS = 24

export type ToggleIntent = "add" | "remove"

/** Clicking an item that is already in the bag takes it out; anything else puts it in */
export function toggleIntent(inBag: boolean): ToggleIntent {
  return inBag ? "remove" : "add"
}

export function centerOf(box: Box): Point {
  return { x: box.left + box.width / 2, y: box.top + box.height / 2 }
}

function distance(a: Point, b: Point): number {
  return Math.hypot(b.x - a.x, b.y - a.y)
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

/** Short hops are quick, trips across a wide screen take a touch longer */
export function flightDuration(from: Point, to: Point): number {
  return Math.round(clamp(420 + distance(from, to) * 0.18, TIMING.flightMinMs, TIMING.flightMaxMs))
}

/** Gentle ease in and out, so the orb lifts off softly and settles into the bag */
export function easeInOutSine(t: number): number {
  return (1 - Math.cos(Math.PI * t)) / 2
}

/** The arc's control point: above the midpoint, higher for longer trips */
export function controlPoint(from: Point, to: Point): Point {
  const lift = clamp(distance(from, to) * 0.3, 40, 180)
  return { x: (from.x + to.x) / 2, y: Math.min(from.y, to.y) - lift }
}

/** Points along a quadratic curve from the button to the bag, spaced by the easing */
export function arcPoints(from: Point, to: Point, steps = STEPS): Point[] {
  const c = controlPoint(from, to)
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = easeInOutSine(i / steps)
    const u = 1 - t
    return {
      x: u * u * from.x + 2 * u * t * c.x + t * t * to.x,
      y: u * u * from.y + 2 * u * t * c.y + t * t * to.y,
    }
  })
}

const round = (n: number) => Math.round(n * 10) / 10

function place(p: Point, size: number, scale: number, rotate = 0): string {
  const turn = rotate ? ` rotate(${round(rotate)}deg)` : ""
  return `translate(${round(p.x - size / 2)}px, ${round(p.y - size / 2)}px) scale(${round(scale * 100) / 100})${turn}`
}

/** The orb fades in as it leaves, shrinks a little on the way, then sinks into the bag */
export function orbKeyframes(points: readonly Point[]): Keyframe[] {
  const last = points.length - 1
  return points.map((p, i) => {
    const t = i / last
    const scale = t < 0.86 ? 1 - 0.4 * t : 0.66 - 2.2 * (t - 0.86)
    const opacity = t === 0 ? 0 : t < 0.12 ? t / 0.12 : t < 0.86 ? 1 : 1 - (t - 0.86) / 0.14
    return { transform: place(p, ORB_SIZE, Math.max(scale, 0.35)), opacity: round(opacity * 100) / 100, offset: round(t * 1000) / 1000 }
  })
}

/** Tiny sparkles that follow the orb's path a beat behind, twinkle, and are gone before it lands */
export function trailKeyframes(points: readonly Point[], index: number): Keyframe[] {
  const size = TRAIL_SIZES[index] ?? TRAIL_SIZES[TRAIL_SIZES.length - 1]
  const last = points.length - 1
  return points.map((p, i) => {
    const t = i / last
    const opacity = t < 0.15 ? (t / 0.15) * 0.85 : t < 0.7 ? 0.85 * (1 - (t - 0.15) / 0.55) : 0
    return { transform: place(p, size, 1 - 0.6 * t, 120 * t), opacity: round(opacity * 100) / 100, offset: round(t * 1000) / 1000 }
  })
}

export type Viewport = { width: number; height: number }

/**
 * Where the orb should fly, or null to skip the flight. A bag on screen is the target. A bag scrolled
 * above the page gets the orb flown up and out past the top edge, straight above it.
 */
export function flightTarget(bag: Box, viewport: Viewport): Point | null {
  if (bag.width === 0 || bag.height === 0) return null
  const center = centerOf(bag)
  const onScreen = bag.top >= 0 && bag.top + bag.height <= viewport.height && center.x >= 0 && center.x <= viewport.width
  if (onScreen) return center
  const above = bag.top + bag.height <= 0
  if (above && center.x >= 0 && center.x <= viewport.width) return { x: center.x, y: -ORB_SIZE * 2 }
  return null
}

/** The header bag's soft bump on landing (spring-like: a little over, a little back) */
export const BUMP_KEYFRAMES = Object.freeze([
  { transform: "scale(1)", offset: 0 },
  { transform: "scale(1.08)", offset: 0.35 },
  { transform: "scale(0.985)", offset: 0.7 },
  { transform: "scale(1)", offset: 1 },
])

/** The count ticks up as the orb lands */
export const COUNT_UP_KEYFRAMES = Object.freeze([
  { transform: "scale(0.6)", opacity: 0.4, offset: 0 },
  { transform: "scale(1.14)", opacity: 1, offset: 0.55 },
  { transform: "scale(1)", opacity: 1, offset: 1 },
])

/** The count eases down when something is taken out */
export const COUNT_DOWN_KEYFRAMES = Object.freeze([
  { transform: "translateY(-3px) scale(0.92)", opacity: 0.5, offset: 0 },
  { transform: "translateY(0) scale(1)", opacity: 1, offset: 1 },
])

/** The button springs back from its squish */
export const RELEASE_ADD_KEYFRAMES = Object.freeze([
  { transform: "scale(0.92)", offset: 0 },
  { transform: "scale(1.05)", offset: 0.55 },
  { transform: "scale(1)", offset: 1 },
])

export const RELEASE_REMOVE_KEYFRAMES = Object.freeze([
  { transform: "scale(0.95)", offset: 0 },
  { transform: "scale(1)", offset: 1 },
])

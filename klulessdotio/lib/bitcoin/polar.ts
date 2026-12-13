import { TOY, type Affine } from "./toy-curve"

const TURN = Math.PI * 2

/**
 * Two decimals is finer than a pixel. Rounding also keeps server and browser output identical:
 * their Math.sin and Math.cos can differ in the last digit, which React reports as a hydration mismatch.
 */
export const round2 = (n: number): number => Math.round(n * 100) / 100

/** A position on a circle of radius r around the centre of a size × size box, turned `fraction` clockwise from the top. */
export function onCircle(fraction: number, size: number, r: number): { cx: number; cy: number } {
  const angle = fraction * TURN
  return { cx: round2(size / 2 + r * Math.sin(angle)), cy: round2(size / 2 - r * Math.cos(angle)) }
}

/** x sets the angle (x/p of a turn), y sets the radius between the inner and outer rings. Mirror points share a spoke. */
export function polarXY(pt: Affine, size: number, rIn: number, rOut: number): { cx: number; cy: number } {
  const r = rIn + ((rOut - rIn) * pt.y) / (TOY.p - 1)
  return onCircle(pt.x / TOY.p, size, r)
}

/** Hour n of an m-hour clock, 0 at the top. */
export function clockXY(n: number, m: number, size: number, r: number): { cx: number; cy: number } {
  return onCircle(n / m, size, r)
}

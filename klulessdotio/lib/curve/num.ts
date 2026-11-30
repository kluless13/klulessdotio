export type NumFormat = "pct" | "bp" | "plain"

/** Drops float noise below 1e-6, so 68.4999999 rounds as the 68.5 it stands for. Apply before any rounding for display. */
export const settle = (x: number): number => Math.round(x * 1e6) / 1e6

/**
 * Settles, then rounds half away from zero, the same on both sides: 68.5 → 69 and −68.5 → −69.
 * Never returns −0. Use it wherever a value is rounded for display or counted in steps.
 */
export function roundAway(x: number): number {
  const s = settle(x)
  const r = Math.sign(s) * Math.round(Math.abs(s))
  return r === 0 ? 0 : r
}

/** roundAway at `places` decimals: 3.625 → 3.63, −2.345 → −2.35. */
export function roundTo(x: number, places: number): number {
  const f = 10 ** places
  const r = roundAway(x * f) / f
  return r === 0 ? 0 : r
}

export function formatNum(value: number, format: NumFormat, decimals = 2): string {
  if (format === "pct") return `${roundTo(value, 2).toFixed(2)}%`
  if (format === "bp") {
    const bp = roundAway(value)
    if (bp === 0) return "0bp"
    return `${bp > 0 ? "+" : "−"}${Math.abs(bp)}bp`
  }
  return roundTo(value, decimals).toFixed(decimals)
}

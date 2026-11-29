export type NumFormat = "pct" | "bp" | "plain"

/** Drops float noise below 1e-6, so 68.4999999 rounds as the 68.5 it stands for. Apply before any rounding for display. */
export const settle = (x: number): number => Math.round(x * 1e6) / 1e6

export function formatNum(raw: number, format: NumFormat, decimals = 2): string {
  const value = settle(raw)
  if (format === "pct") return `${value.toFixed(2)}%`
  if (format === "bp") {
    const bp = Math.round(value)
    if (bp === 0) return "0bp"
    return `${bp > 0 ? "+" : "−"}${Math.abs(bp)}bp`
  }
  return value.toFixed(decimals)
}

export type NumFormat = "pct" | "bp" | "plain"

export function formatNum(value: number, format: NumFormat, decimals = 2): string {
  if (format === "pct") return `${value.toFixed(2)}%`
  if (format === "bp") {
    const bp = Math.round(value)
    if (bp === 0) return "0bp"
    return `${bp > 0 ? "+" : "−"}${Math.abs(bp)}bp`
  }
  return value.toFixed(decimals)
}

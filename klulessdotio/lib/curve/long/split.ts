import type { LongEnd } from "../types"

/** Each part's share of the 10Y bar, in percent. Null when either part is missing or not positive, since the bar couldn't be drawn truly. */
export function splitWidths(split: LongEnd["split"]): { real: number; breakeven: number } | null {
  if (!split || !Number.isFinite(split.real) || !Number.isFinite(split.breakeven)) return null
  if (split.real <= 0 || split.breakeven <= 0) return null
  const total = split.real + split.breakeven
  return { real: (split.real / total) * 100, breakeven: (split.breakeven / total) * 100 }
}

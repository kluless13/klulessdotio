import type { Point } from "../types"

export type RangeChange = { twoY: number; fed: number }

const mid = (upper: readonly Point[], lower: readonly Point[], i: number) => (upper.at(i)![1] + lower.at(i)![1]) / 2

/** How far the 2Y and the Fed midpoint moved across a window, in bp. Null when a series is empty. */
export function rangeChange(twoY: readonly Point[], upper: readonly Point[], lower: readonly Point[]): RangeChange | null {
  if (twoY.length < 2 || upper.length === 0 || lower.length === 0) return null
  return {
    twoY: (twoY.at(-1)![1] - twoY[0][1]) * 100,
    fed: (mid(upper, lower, -1) - mid(upper, lower, 0)) * 100,
  }
}

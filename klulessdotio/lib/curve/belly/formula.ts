import { formatNum, roundTo } from "../num"
import type { Belly } from "../types"

/** A number as text with a real minus, never a hyphen. */
export const withMinus = (text: string): string => text.replace("-", "−")

const plain = (n: number): string => {
  const text = formatNum(n, "plain")
  return withMinus(Number(text) === 0 ? text.replace("-", "") : text)
}

/** "2 × 4.65 − 4.61 − 4.85 = −0.16": the butterfly worked out in percent. Null when any yield is missing. */
export function formulaText(b: Belly): string | null {
  if (![b.y2, b.y5, b.y10, b.fly].every(Number.isFinite)) return null
  return `2 × ${plain(b.y5)} − ${plain(b.y2)} − ${plain(b.y10)} = ${plain(roundTo(b.fly / 100, 2))}`
}

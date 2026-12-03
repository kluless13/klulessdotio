import { addMonths } from "./months"
import type { Series } from "./types"

/**
 * One NBER recession read from FRED USREC. `start` is the first recession month, `peak` the month before it,
 * `trough` the last recession month. `label` is the start year, the name the page uses ("2008" for the one that began in January 2008).
 */
export type Recession = { peak: string; start: string; trough: string; label: string }

/** Recessions from USREC, oldest first. One still running at the series end closes on the last month. `since` keeps those starting on or after it. */
export function recessions(usrec: Series, since = "0000-01"): Recession[] {
  const out: Recession[] = []
  let start: string | null = null
  let last: string | null = null
  for (const { month, value } of usrec) {
    if (value === 1 && start === null) start = month
    if (value !== 1 && start !== null && last !== null) {
      out.push({ peak: addMonths(start, -1), start, trough: last, label: start.slice(0, 4) })
      start = null
    }
    last = month
  }
  if (start !== null && last !== null) out.push({ peak: addMonths(start, -1), start, trough: last, label: start.slice(0, 4) })
  return out.filter((r) => r.start >= since)
}

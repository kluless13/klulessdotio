import { daysBetween } from "../dates"

export type TimeTick = { day: string; label: string }

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
const MAX_TICKS = 6
const YEARS_FROM_DAYS = 3 * 365

const pad = (n: number) => String(n).padStart(2, "0")

/** Month starts from `from` to `to`, as [year, month 1 to 12]. */
function monthStarts(from: string, to: string): [number, number][] {
  const out: [number, number][] = []
  let y = Number(from.slice(0, 4))
  let m = Number(from.slice(5, 7))
  if (from.slice(8, 10) !== "01") [y, m] = m === 12 ? [y + 1, 1] : [y, m + 1]
  while (`${y}-${pad(m)}-01` <= to) {
    out.push([y, m])
    ;[y, m] = m === 12 ? [y + 1, 1] : [y, m + 1]
  }
  return out
}

/**
 * About six time labels for the window: years for long windows, else month starts.
 * Steps line up with the calendar (even years, Jan/Mar/May...) so neighbouring windows read alike.
 */
export function timeTicks(from: string, to: string): TimeTick[] {
  const starts = monthStarts(from, to)
  if (daysBetween(from, to) > YEARS_FROM_DAYS) {
    const years = starts.filter(([, m]) => m === 1).map(([y]) => y)
    const step = Math.max(1, Math.ceil(years.length / MAX_TICKS))
    return years.filter((y) => y % step === 0).map((y) => ({ day: `${y}-01-01`, label: String(y) }))
  }
  const step = Math.max(1, Math.ceil(starts.length / MAX_TICKS))
  return starts
    .filter(([y, m]) => (y * 12 + m - 1) % step === 0)
    .map(([y, m]) => ({ day: `${y}-${pad(m)}-01`, label: m === 1 && starts.length > 12 ? String(y) : MONTHS[m - 1] }))
}

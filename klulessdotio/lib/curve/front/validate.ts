import { fmtFullDay } from "../copy/format"
import { addDays } from "../dates"

const DAY = /^\d{4}-\d{2}-\d{2}$/

function isDay(s: string): boolean {
  return DAY.test(s) && !Number.isNaN(Date.parse(`${s}T00:00:00Z`)) && addDays(s, 0) === s
}

/** One plain line saying what is wrong with a custom range, or null when it can be drawn. */
export function validateRange(from: string, to: string, first: string, last: string): string | null {
  if (!isDay(from) || !isDay(to)) return "Use dates written as YYYY-MM-DD."
  if (from < first || to > last) return `Pick dates from ${fmtFullDay(first)} to ${fmtFullDay(last)}.`
  if (from >= to) return "Pick a from date before the to date."
  return null
}

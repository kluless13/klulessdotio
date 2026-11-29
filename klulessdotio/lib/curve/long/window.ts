import { bp } from "../copy/format"
import { shiftMonths, type DayRange } from "../front/window"
import { STEEPENER_REF } from "../snapshot/sections"
import type { Steepener } from "../types"

const LEAD_MONTHS = 2

/** The term premium chart's days: from the earlier of the fixed example less two months and the compare day, to the as-of day. */
export function tpWindow(compare: string, asof: string): DayRange {
  const lead = shiftMonths(STEEPENER_REF.from, -LEAD_MONTHS)
  return { from: compare < lead ? compare : lead, to: asof }
}

/** The fixed teaching window clipped to the chart's days. Null when they don't overlap. */
export function shadeSpan(w: DayRange): DayRange | null {
  const from = STEEPENER_REF.from > w.from ? STEEPENER_REF.from : w.from
  const to = STEEPENER_REF.to < w.to ? STEEPENER_REF.to : w.to
  return from < to ? { from, to } : null
}

/** "Fed cuts 100bp", from the fixed example's own Fed change. Null when it has none. */
export function shadeLabel(ref: Steepener | null): string | null {
  if (!ref || ref.fedMid === null || !Number.isFinite(ref.fedMid) || bp(ref.fedMid) === "0bp") return null
  return `Fed ${ref.fedMid < 0 ? "cuts" : "hikes"} ${bp(ref.fedMid)}`
}

import { labelHistory } from "../math"
import { roundTo } from "../num"
import type { BellyExample, Point } from "../types"

/** Data days from a spell's start to the "how it went" reading, about 3 months. */
export const AFTER_DAYS = 63
const PER_KIND = 2

const KINDS = { Cheap: "cheap", Rich: "rich" } as const

/**
 * The latest spells of the fly being Cheap or Rich in its history, found with the belly signal's own label and hysteresis.
 * Up to two per kind, newest first. A start with no usable fly is dropped.
 */
export function bellyExamples(fly: Point[]): BellyExample[] {
  const at = new Map(fly.map(([day], i) => [day, i]))
  const starts = labelHistory(fly, "Cheap", "Rich").changes.flatMap((c) => {
    const kind = c.to === "Cheap" || c.to === "Rich" ? KINDS[c.to] : null
    const i = at.get(c.day)
    return kind && i !== undefined && Number.isFinite(c.value) && Number.isFinite(c.pct) ? [{ kind, c, i }] : []
  })
  const latest = (kind: BellyExample["kind"]) => starts.filter((s) => s.kind === kind).slice(-PER_KIND)
  return [...latest("cheap"), ...latest("rich")]
    .map(({ kind, c, i }): BellyExample => {
      const next = fly[i + AFTER_DAYS]
      const after = next && Number.isFinite(next[1]) ? { day: next[0], fly: roundTo(next[1], 2) } : null
      return { kind, day: c.day, fly: roundTo(c.value, 2), pct: roundTo(c.pct, 2), after }
    })
    .sort((a, b) => (a.day < b.day ? 1 : -1))
}

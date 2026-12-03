import type { IndexDef } from "./catalogue"
import { addMonths } from "./months"
import type { Recession } from "./recessions"
import type { Point, Series } from "./types"

export type Headline = { value: string; caption: string; noRecession: boolean } | null

/** Just enough of a loaded panel for the headline; `load.ts` builds the full type. */
type Loaded = { panel: { label: string }; series: Series; failed: boolean }

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
const LOOKBACK = 60
const MINUS = "−"

export const monthLabel = (month: string) => `${MONTHS[Number(month.slice(5, 7)) - 1]} ${month.slice(0, 4)}`

const signed = (n: number, digits: number) => `${n < 0 ? MINUS : ""}${Math.abs(n).toFixed(digits)}`
const lowerFirst = (s: string) => (/^[A-Z][a-z]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s)

function pick(points: Point[], better: (a: number, b: number) => boolean): Point {
  // Ties go to the later month, the more recent turn.
  return points.reduce((best, p) => (better(p.value, best.value) || p.value === best.value ? p : best))
}

/**
 * The big number beside an index's title. Lead indexes: the change from the high of the last 5 years to the latest reading,
 * or from the 5-year low when the latest reading is the high. The Sahm rule: its latest reading. Everything else: none.
 */
export function headline(def: IndexDef, panels: readonly Loaded[], recs: readonly Recession[]): Headline {
  const main = panels[0]
  if (!main || main.failed || main.series.length === 0) return null
  const latest = main.series[main.series.length - 1]
  if (def.tier === "yardstick") return { value: signed(latest.value, 2), caption: `latest reading, ${monthLabel(latest.month)}`, noRecession: false }
  if (def.tier !== "lead" || def.leadMode !== "peak") return null

  const recent = main.series.filter((p) => p.month >= addMonths(latest.month, -(LOOKBACK - 1)))
  const high = pick(recent, (a, b) => a > b)
  const label = lowerFirst(main.panel.label)
  if (high.month === latest.month) {
    const low = pick(recent, (a, b) => a < b)
    const change = Math.round(((latest.value - low.value) / low.value) * 100)
    return { value: `+${change}%`, caption: `${label} since ${monthLabel(low.month)}`, noRecession: false }
  }
  const change = Math.round(((latest.value - high.value) / high.value) * 100)
  const noRecession = !recs.some((r) => r.start > high.month)
  return { value: `${signed(change, 0)}%`, caption: `${label} since ${monthLabel(high.month)}${noRecession ? ", with no recession" : ""}`, noRecession }
}

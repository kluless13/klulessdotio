import type { IndexDef } from "./catalogue"
import { addMonths } from "./months"
import type { Recession } from "./recessions"
import type { Point, Series } from "./types"

export type Headline = { value: string; caption: string; noRecession: boolean } | null

/** The headline plus what the page needs around it: the month it counts from and the rounded change. */
export type Turn = { headline: NonNullable<Headline>; month: string; change: number; label: string }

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
 * Lead indexes: the change from the high of the last 5 years to the latest reading, or from the 5-year low when the latest
 * reading is the high. The Sahm rule: its latest reading. Everything else: none.
 * "No recession" is only said when the recession dates loaded (`haveRecs`).
 */
export function headlineTurn(def: IndexDef, panels: readonly Loaded[], recs: readonly Recession[], haveRecs = true): Turn | null {
  const main = panels[0]
  if (!main || main.failed || main.series.length === 0) return null
  const latest = main.series[main.series.length - 1]
  const label = lowerFirst(main.panel.label)
  if (def.tier === "yardstick") {
    return { headline: { value: signed(latest.value, 2), caption: `latest reading, ${monthLabel(latest.month)}`, noRecession: false }, month: latest.month, change: 0, label }
  }
  if (def.tier !== "lead" || def.leadMode !== "peak") return null

  const recent = main.series.filter((p) => p.month >= addMonths(latest.month, -(LOOKBACK - 1)))
  const high = pick(recent, (a, b) => a > b)
  if (high.month === latest.month) {
    const low = pick(recent, (a, b) => a < b)
    const change = Math.round(((latest.value - low.value) / low.value) * 100)
    return { headline: { value: `+${change}%`, caption: `${label} since ${monthLabel(low.month)}`, noRecession: false }, month: low.month, change, label }
  }
  const change = Math.round(((latest.value - high.value) / high.value) * 100)
  // Any recession still running at the high, or starting after it, counts.
  const noRecession = haveRecs && !recs.some((r) => r.trough >= high.month)
  const caption = `${label} since ${monthLabel(high.month)}${noRecession ? ", with no recession" : ""}`
  return { headline: { value: `${signed(change, 0)}%`, caption, noRecession }, month: high.month, change, label }
}

/** A false alarm: down 20% or more from its 5-year high, with no recession since. The page callout and the share card both use it. */
export const FALSE_ALARM_AT = -20
export const isFalseAlarm = (turn: Turn | null): boolean => turn !== null && turn.headline.noRecession && turn.change <= FALSE_ALARM_AT

/** The big number beside an index's title. */
export const headline = (def: IndexDef, panels: readonly Loaded[], recs: readonly Recession[]): Headline => headlineTurn(def, panels, recs)?.headline ?? null

import { addMonths, monthsBetween, smooth3 } from "./months"
import type { Recession } from "./recessions"
import type { Series } from "./types"

/** Our own measure, labelled "our calculation" on the page. Strict on purpose so it never flatters an index. */
export type Lead = { recession: Recession; months: number | null; result: "lead" | "no clear peak" | "no data" }

type Opts = { smooth?: boolean }

const SINCE = "1980-01"
const WINDOW = 24
const AFTER = 12
const MOVE = 0.03

const lookup = (series: Series, opts: Opts = {}) => new Map((opts.smooth === false ? series : smooth3(series)).map((p) => [p.month, p.value]))
const since1980 = (recs: Recession[]) => recs.filter((r) => r.start >= SINCE)

/** The months from `from` to `to` that have a value, in order. */
function windowOf(values: Map<string, number>, from: string, to: string): [string, number][] {
  const out: [string, number][] = []
  for (let m = from; m <= to; m = addMonths(m, 1)) {
    const v = values.get(m)
    if (v !== undefined) out.push([m, v])
  }
  return out
}

/** Highest point in the 24 months before each recession since 1980, never reaching back past the previous recession's end. */
export function peakLeads(series: Series, recs: Recession[], opts: Opts = {}): Lead[] {
  const values = lookup(series, opts)
  return since1980(recs).map((recession): Lead => {
    const previous = recs.filter((r) => r.trough < recession.start).at(-1)
    let from = addMonths(recession.start, -WINDOW)
    if (previous && previous.trough >= from) from = addMonths(previous.trough, 1)
    const atStart = values.get(recession.start)
    if (!values.has(from) || atStart === undefined) return { recession, months: null, result: "no data" }
    // Ties go to the later month, the one nearer the recession.
    const [peakMonth, peak] = windowOf(values, from, recession.start).reduce((best, p) => (p[1] >= best[1] ? p : best))
    const counts = peakMonth !== from && peakMonth !== recession.start && (peak - atStart) / peak >= MOVE
    return counts ? { recession, months: monthsBetween(peakMonth, recession.start), result: "lead" } : { recession, months: null, result: "no clear peak" }
  })
}

/** Lowest point from 24 months before to 12 after each recession's end. Negative months mean the low came before the end. */
export function troughLeads(series: Series, recs: Recession[], opts: Opts = {}): Lead[] {
  const values = lookup(series, opts)
  return since1980(recs).map((recession): Lead => {
    const from = addMonths(recession.trough, -WINDOW)
    const to = addMonths(recession.trough, AFTER)
    if (!values.has(from) || !values.has(to)) return { recession, months: null, result: "no data" }
    const [lowMonth, low] = windowOf(values, from, to).reduce((best, p) => (p[1] < best[1] ? p : best))
    const after = windowOf(values, addMonths(lowMonth, 1), addMonths(lowMonth, AFTER)).map(([, v]) => v)
    const counts = lowMonth !== from && lowMonth !== to && after.some((v) => (v - low) / low >= MOVE)
    return counts ? { recession, months: monthsBetween(recession.trough, lowMonth), result: "lead" } : { recession, months: null, result: "no clear peak" }
  })
}

/** For the lipstick legend: did the share rise from each recession's peak month to its trough? Only recessions the series covers count. */
export function shareRose(share: Series, recs: Recession[]): { rose: number; total: number } {
  const values = new Map(share.map((p) => [p.month, p.value]))
  const covered = recs.flatMap((r) => {
    const a = values.get(r.peak)
    const b = values.get(r.trough)
    return a === undefined || b === undefined ? [] : [b > a]
  })
  return { rose: covered.filter(Boolean).length, total: covered.length }
}

export type Move = { recession: Recession; result: "rose" | "fell" | "no data" }

/** The same test as `shareRose`, one result per recession since 1980, for the scoreboard. */
export function shareMoves(share: Series, recs: Recession[]): Move[] {
  const values = new Map(share.map((p) => [p.month, p.value]))
  return since1980(recs).map((recession): Move => {
    const a = values.get(recession.peak)
    const b = values.get(recession.trough)
    if (a === undefined || b === undefined) return { recession, result: "no data" }
    return { recession, result: b > a ? "rose" : "fell" }
  })
}

const plural = (n: number) => (n === 1 ? "1 month" : `${n} months`)
const span = (a: number, b: number) => (a === b ? plural(a) : `${a} to ${b} months`)

function scope(leads: Lead[], first: string): { counted: number[]; covered: number; when: string } {
  const covered = leads.filter((l) => l.result !== "no data")
  const counted = covered.flatMap((l) => (l.result === "lead" && l.months !== null ? [l.months] : []))
  const all = covered.length === leads.length && covered[0]?.recession.start.startsWith("1980")
  const when = all ? "since 1980" : `since its data starts in ${first.slice(0, 4)}`
  return { counted, covered: covered.length, when }
}

/** "Peaked 6 to 18 months before 5 of the 6 recessions since 1980." `first` is the series' first month. */
export function leadSummary(leads: Lead[], first: string): string {
  const { counted, covered, when } = scope(leads, first)
  if (counted.length === 0) return `No clear peak before any of the ${covered} recessions it covers.`
  return `Peaked ${span(Math.min(...counted), Math.max(...counted))} before ${counted.length} of the ${covered} recessions ${when}.`
}

/** When the lows came, from the earliest (`lo`) to the latest (`hi`), in months after the end. A low in the end month reads "up to", never "0 to". */
function lowTiming(lo: number, hi: number): string {
  if (lo === 0 && hi === 0) return "right at"
  if (hi === 0) return `up to ${plural(-lo)} before`
  if (lo === 0) return `up to ${plural(hi)} after`
  if (hi < 0) return `${span(-hi, -lo)} before`
  if (lo > 0) return `${span(lo, hi)} after`
  return `between ${plural(-lo)} before and ${plural(hi)} after`
}

/** "Its low came 2 to 9 months before the end of 3 of the 6 recessions since 1980." */
export function troughSummary(troughs: Lead[], first: string): string {
  const { counted, covered, when } = scope(troughs, first)
  if (counted.length === 0) return `No clear low around any of the ${covered} recessions it covers.`
  return `Its low came ${lowTiming(Math.min(...counted), Math.max(...counted))} the end of ${counted.length} of the ${covered} recessions ${when}.`
}

import { addDays } from "../dates"
import type { Series, SeriesId, Vs } from "../types"

export type Data = Record<SeriesId, Series>
export type Ctx = {
  data: Data
  asof: string
  // Curve days on or before asof, ascending.
  days: string[]
  at: (id: SeriesId, day: string) => number | null
  fedMid: (day: string) => number | null
}

const CORE: readonly SeriesId[] = ["DGS2", "DGS5", "DGS10", "DGS30"]
const LOOKBACK: Record<Exclude<Vs, { date: string }>, number> = { "1w": 7, "1m": 30, "3m": 91, "1y": 365, "5y": 1826, ytd: 0 }

type Index = { keys: string[]; values: number[] }
const indexes = new WeakMap<Series, Index>()

function indexOf(series: Series): Index {
  const cached = indexes.get(series)
  if (cached) return cached
  const index = { keys: [...series.keys()], values: [...series.values()] }
  indexes.set(series, index)
  return index
}

// Position of the last key on or before day, or -1; binary search because asOf scans are too slow over 10 years.
export function floorIndex(keys: string[], day: string): number {
  let lo = 0
  let hi = keys.length - 1
  let found = -1
  while (lo <= hi) {
    const mid = (lo + hi) >> 1
    if (keys[mid] <= day) {
      found = mid
      lo = mid + 1
    } else hi = mid - 1
  }
  return found
}

export function valueAt(series: Series, day: string): number | null {
  const { keys, values } = indexOf(series)
  const i = floorIndex(keys, day)
  return i < 0 ? null : values[i]
}

// Days on which DGS2, DGS5, DGS10 and DGS30 all have a value.
export function curveDays(data: Data): string[] {
  return [...data.DGS2.keys()].filter((d) => CORE.every((id) => data[id].has(d)))
}

export function latestCurveDay(data: Data): string {
  const days = curveDays(data)
  if (days.length === 0) throw new Error("No day has all core Treasury yields")
  return days[days.length - 1]
}

export function lookbackTarget(asof: string, vs: Vs): string {
  if (typeof vs === "object") return vs.date
  if (vs === "ytd") return `${Number(asof.slice(0, 4)) - 1}-12-31`
  return addDays(asof, -LOOKBACK[vs])
}

// Latest curve day on or before the window start; the first curve day if the window predates the data.
export function compareDay(data: Data, asof: string, vs: Vs): string {
  const days = curveDays(data)
  const i = floorIndex(days, lookbackTarget(asof, vs))
  return days[Math.max(i, 0)]
}

export function makeCtx(data: Data, asof: string): Ctx {
  const all = curveDays(data)
  const days = all.slice(0, floorIndex(all, asof) + 1)
  const at = (id: SeriesId, day: string) => valueAt(data[id], day)
  const fedMid = (day: string) => {
    const upper = at("DFEDTARU", day)
    const lower = at("DFEDTARL", day)
    return upper === null || lower === null ? null : (upper + lower) / 2
  }
  return { data, asof, days, at, fedMid }
}

// Curve days inside [from, asof].
export function daysFrom(ctx: Ctx, from: string): string[] {
  return ctx.days.slice(floorIndex(ctx.days, addDays(from, -1)) + 1)
}

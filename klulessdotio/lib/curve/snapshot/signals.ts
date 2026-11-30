import { addDays } from "../dates"
import { labelHistory, percentileRank } from "../math"
import type { BillTenor, Bills, Point, SeriesId, Signal } from "../types"
import { daysFrom, type Ctx } from "./context"

/** Years of daily history each percentile is ranked against. */
export const HISTORY_YEARS = 10
const TEN_YEARS_DAYS = Math.round(HISTORY_YEARS * 365.2)
export const BILL_SERIES: Record<BillTenor, SeriesId> = { "1M": "DGS1MO", "3M": "DGS3MO", "6M": "DGS6MO", "1Y": "DGS1" }

export const windowStart = (asof: string) => addDays(asof, -TEN_YEARS_DAYS)

// Percentile and hysteresis label over the whole window; alerts are only the changes since compare.
export function signal(points: Point[], hi: string, lo: string, compare: string): Signal | null {
  if (points.length === 0) return null
  const { label, changes } = labelHistory(points, hi, lo)
  const values = points.map(([, v]) => v)
  const value = values[values.length - 1]
  return {
    value,
    pct: percentileRank(values, value),
    label,
    since: changes.at(-1)?.day ?? null,
    changes: changes.filter((c) => c.day >= compare),
  }
}

// 2Y minus the Fed midpoint, bp.
export function frontPoints(ctx: Ctx, from: string): Point[] {
  const out: Point[] = []
  for (const day of daysFrom(ctx, from)) {
    const mid = ctx.fedMid(day)
    if (mid !== null) out.push([day, (ctx.data.DGS2.get(day)! - mid) * 100])
  }
  return out
}

// 2·5Y − 2Y − 10Y, bp: positive means the belly yields more than its wings (cheap).
export function flyPoints(ctx: Ctx, from: string): Point[] {
  const { DGS2, DGS5, DGS10 } = ctx.data
  return daysFrom(ctx, from).map((d) => [d, (2 * DGS5.get(d)! - DGS2.get(d)! - DGS10.get(d)!) * 100])
}

export function seriesPoints(ctx: Ctx, id: SeriesId, from: string): Point[] {
  return [...ctx.data[id]].filter(([d]) => d >= from && d <= ctx.asof)
}

// A bill yield minus SOFR on days both print, bp.
export function spreadPoints(ctx: Ctx, id: SeriesId, from: string): Point[] {
  const bill = ctx.data[id]
  const out: Point[] = []
  for (const [day, sofr] of ctx.data.SOFR) {
    if (day < from || day > ctx.asof) continue
    const y = bill.get(day)
    if (y !== undefined) out.push([day, (y - sofr) * 100])
  }
  return out
}

export function bills(ctx: Ctx): Bills | null {
  const sofr = ctx.at("SOFR", ctx.asof)
  if (sofr === null) return null
  const from = windowStart(ctx.asof)
  const spreads = (Object.keys(BILL_SERIES) as BillTenor[]).map((tenor) => ({ tenor, points: spreadPoints(ctx, BILL_SERIES[tenor], from) }))
  const ladder = spreads.flatMap(({ tenor, points }) => {
    if (points.length === 0) return []
    const spread = points[points.length - 1][1]
    return [{ tenor, spread, pct: percentileRank(points.map(([, v]) => v), spread) }]
  })
  const first = spreads.find((r) => r.tenor === "1M")?.points[0]?.[0] ?? null
  return { sofr, from: first, effr: ctx.at("EFFR", ctx.asof), iorb: ctx.at("IORB", ctx.asof), ladder }
}

export function signals(ctx: Ctx, compare: string) {
  const from = windowStart(ctx.asof)
  return {
    front: signal(frontPoints(ctx, from), "Stretched", "Stretched low", compare),
    belly: signal(flyPoints(ctx, from), "Cheap", "Rich", compare)!,
    long: signal(seriesPoints(ctx, "THREEFYTP10", from), "Stretched", "Low", compare),
    bills: signal(spreadPoints(ctx, "DGS1MO", from), "Stretched", "Stretched low", compare),
  }
}

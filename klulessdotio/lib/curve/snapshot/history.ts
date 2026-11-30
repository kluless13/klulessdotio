import { addDays } from "../dates"
import type { BillTenor, CurveSnapshot, Point } from "../types"
import { daysFrom, type Ctx } from "./context"
import { curveAt } from "./sections"
import { BILL_SERIES, flyPoints, seriesPoints, spreadPoints } from "./signals"

const TP_FROM = "2024-07-01"
const BILL_SPREAD_DAYS = 183
const YEAR_DAYS = 365

// Derived bp values carry float noise; two decimals keep the payload small, and || 0 drops JSON-unsafe -0.
const tidy = (points: Point[]): Point[] => points.map(([d, v]) => [d, Math.round(v * 100) / 100 || 0])

export function history(ctx: Ctx): CurveSnapshot["history"] {
  const onDays = (id: "DFEDTARU" | "DFEDTARL"): Point[] =>
    ctx.days.flatMap((d): Point[] => {
      const v = ctx.at(id, d)
      return v === null ? [] : [[d, v]]
    })
  const yearAgo = addDays(ctx.asof, -YEAR_DAYS)
  const spreadFrom = addDays(ctx.asof, -BILL_SPREAD_DAYS)
  const billSpreads = Object.fromEntries(
    (Object.keys(BILL_SERIES) as BillTenor[]).map((t) => [t, tidy(spreadPoints(ctx, BILL_SERIES[t], spreadFrom))]),
  ) as Record<BillTenor, Point[]>
  return {
    twoY: ctx.days.map((d) => [d, ctx.data.DGS2.get(d)!]),
    fedUpper: onDays("DFEDTARU"),
    fedLower: onDays("DFEDTARL"),
    fly: tidy(flyPoints(ctx, yearAgo)),
    tp: seriesPoints(ctx, "THREEFYTP10", TP_FROM),
    billSpread: billSpreads["1M"],
    billSpreads,
    curves: daysFrom(ctx, yearAgo).map((day) => ({ day, curve: curveAt(ctx, day).curve })),
  }
}

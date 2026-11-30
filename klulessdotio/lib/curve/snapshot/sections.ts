import { moveClass, ols2, TENOR_SERIES, TENOR_YEARS } from "../math"
import type { Belly, Curve, LongEnd, Move, Point, SeriesId, SpreadName, Steepener, Tenor } from "../types"
import { daysFrom, type Ctx } from "./context"
import { bellyExamples } from "./examples"

const TENORS = Object.keys(TENOR_YEARS) as Tenor[]
const SPREADS: [SpreadName, Tenor, Tenor][] = [["2s10s", "2Y", "10Y"], ["2s30s", "2Y", "30Y"], ["3m30s", "3M", "30Y"], ["5s30s", "5Y", "30Y"]]

// A missing non-core tenor is interpolated in years between its quoted neighbours so blocks still chain.
function fill(raw: Record<Tenor, number | null>): { curve: Curve; filled: Tenor[] } {
  const known = TENORS.filter((t) => raw[t] !== null)
  const filled = TENORS.filter((t) => raw[t] === null)
  const value = (t: Tenor): number => {
    if (raw[t] !== null) return raw[t] as number
    const x = TENOR_YEARS[t]
    const left = [...known].reverse().find((k) => TENOR_YEARS[k] < x)
    const right = known.find((k) => TENOR_YEARS[k] > x)
    if (!left) return raw[right!] as number
    if (!right) return raw[left] as number
    const [xa, xb, ya, yb] = [TENOR_YEARS[left], TENOR_YEARS[right], raw[left] as number, raw[right] as number]
    return ya + ((yb - ya) * (x - xa)) / (xb - xa)
  }
  return { curve: Object.fromEntries(TENORS.map((t) => [t, value(t)])) as Curve, filled }
}

export function curveAt(ctx: Ctx, day: string): { curve: Curve; filled: Tenor[] } {
  return fill(Object.fromEntries(TENORS.map((t) => [t, ctx.at(TENOR_SERIES[t], day)])) as Record<Tenor, number | null>)
}

export function move(now: Curve, then: Curve): Move {
  const changes = Object.fromEntries(TENORS.map((t) => [t, (now[t] - then[t]) * 100])) as Record<Tenor, number>
  const spreads = Object.fromEntries(
    SPREADS.map(([name, a, b]) => [name, { now: (now[b] - now[a]) * 100, change: (now[b] - now[a] - (then[b] - then[a])) * 100 }]),
  ) as Move["spreads"]
  return { changes, class: moveClass(changes["2Y"], changes["30Y"]), spreads }
}

// A cutting Fed with a rising 30Y is the steepening twist this card watches for.
export function steepener(ctx: Ctx, from: string, to: string, m: Move): Steepener {
  const midNow = ctx.fedMid(to)
  const midThen = ctx.fedMid(from)
  const fedMid = midNow === null || midThen === null ? null : (midNow - midThen) * 100
  const thirtyY = m.changes["30Y"]
  return { fedMid, threeM: m.changes["3M"], thirtyY, warning: fedMid !== null && fedMid < 0 && thirtyY > 0, class: m.class }
}

// Fixed teaching row: the Fed cut 100bp from Sep 2024 while the 30Y rose, the twist the card warns about.
export const STEEPENER_REF = { from: "2024-09-17", to: "2025-01-14" } as const
const STEEPENER_REF_SERIES: SeriesId[] = ["DGS2", "DGS3MO", "DGS30"]

// Null when the as-of predates the window or its series are missing, rather than a row built from filled gaps.
export function steepenerRef(ctx: Ctx): Steepener | null {
  const { from, to } = STEEPENER_REF
  if (to > ctx.asof) return null
  const quoted = STEEPENER_REF_SERIES.every((id) => ctx.at(id, from) !== null && ctx.at(id, to) !== null)
  if (!quoted || ctx.fedMid(from) === null || ctx.fedMid(to) === null) return null
  return steepener(ctx, from, to, move(curveAt(ctx, to).curve, curveAt(ctx, from).curve))
}

const quantile = (sorted: number[], p: number) => sorted[Math.floor(p * (sorted.length - 1))]
const diffs = (xs: number[]) => xs.slice(1).map((x, i) => x - xs[i])

// Share of daily 5Y moves explained by the 2Y versus the 30Y over the compare window.
function pull(ctx: Ctx, compare: string): Belly["pull"] {
  const days = daysFrom(ctx, compare)
  if (days.length < 3) return null
  const col = (id: "DGS2" | "DGS5" | "DGS30") => diffs(days.map((d) => ctx.data[id].get(d)!))
  const { share1, share2 } = ols2(col("DGS2"), col("DGS30"), col("DGS5"))
  return Number.isFinite(share1) && Number.isFinite(share2) ? { front: share1 * 100, long: share2 * 100 } : null
}

export function belly(ctx: Ctx, compare: string, curve: Curve, fly: Point[]): Belly {
  const sorted = fly.map(([, v]) => v).sort((a, b) => a - b)
  return {
    y2: curve["2Y"],
    y5: curve["5Y"],
    y10: curve["10Y"],
    fly: fly[fly.length - 1][1],
    band: [quantile(sorted, 0.25), quantile(sorted, 0.75)],
    pull: pull(ctx, compare),
    examples: bellyExamples(fly),
  }
}

export function longEnd(ctx: Ctx, curve: Curve, tp: Point[]): LongEnd {
  const real = ctx.at("DFII10", ctx.asof)
  const breakeven = ctx.at("T10YIE", ctx.asof)
  const last = tp.at(-1)
  return {
    tenY: curve["10Y"],
    split: real === null || breakeven === null ? null : { real, breakeven },
    inflation5y5y: ctx.at("T5YIFR", ctx.asof),
    termPremium: last ? { value: last[1], day: last[0] } : null,
  }
}

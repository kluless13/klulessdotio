import { moveClass } from "./math"
import { compareDay, curveDays, makeCtx, type Data } from "./snapshot/context"
import { curveAt } from "./snapshot/sections"
import type { Curve, Vs } from "./types"

export type TimeframeId = Exclude<Vs, { date: string }>
export type Timeframe = {
  vs: TimeframeId
  day: string
  /** The curve on `day`, all 11 tenors, for the mini chart. */
  curve: Curve
  /** Change since `day` in bp. */
  changes: { "2Y": number; "10Y": number; "30Y": number }
  class: string
}

export const TIMEFRAME_IDS: readonly TimeframeId[] = ["1w", "1m", "3m", "ytd", "1y", "5y"]

const finite = (curve: Curve): boolean => Object.values(curve).every(Number.isFinite)

function build(data: Data, now: Curve, asof: string, vs: TimeframeId): Timeframe | null {
  const day = compareDay(data, asof, vs)
  const then = curveAt(makeCtx(data, asof), day).curve
  if (!finite(then)) return null
  const changes = { "2Y": (now["2Y"] - then["2Y"]) * 100, "10Y": (now["10Y"] - then["10Y"]) * 100, "30Y": (now["30Y"] - then["30Y"]) * 100 }
  return { vs, day, curve: then, changes, class: moveClass(changes["2Y"], changes["30Y"]) }
}

/** The six compare windows from data already fetched: the then-curve and the 2Y, 10Y and 30Y changes for each. A window it cannot build is left out. */
export function timeframes(data: Data, asof: string): Timeframe[] {
  try {
    const days = curveDays(data).filter((d) => d <= asof)
    if (days.length === 0) return []
    const day = days[days.length - 1]
    const now = curveAt(makeCtx(data, day), day).curve
    if (!finite(now)) return []
    return TIMEFRAME_IDS.flatMap((vs) => {
      try {
        const t = build(data, now, day, vs)
        return t ? [t] : []
      } catch {
        return []
      }
    })
  } catch {
    return []
  }
}

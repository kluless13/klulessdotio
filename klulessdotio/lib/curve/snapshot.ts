import { fedMoves, episodes } from "./fed"
import { nextMeeting } from "./fomc"
import { compareDay, curveDays, latestCurveDay, makeCtx, type Data } from "./snapshot/context"
import { expectations, fedPath, stir } from "./snapshot/front"
import { history } from "./snapshot/history"
import { belly, curveAt, longEnd, move, steepener, steepenerRef } from "./snapshot/sections"
import { bills, flyPoints, seriesPoints, signals, windowStart } from "./snapshot/signals"
import type { CurveSnapshot, Vs } from "./types"

export { compareDay, latestCurveDay }

// FRED history starts here, so every Fed move in the data is counted.
const HISTORY_FROM = "2014-01-01"

// Snap a requested day back to the latest curve day so every lookup lands on data.
function effectiveAsof(data: Data, asof: string): string {
  const days = makeCtx(data, asof).days
  if (days.length === 0) throw new Error(`No curve data on or before ${asof}`)
  return days[days.length - 1]
}

export function buildSnapshot(data: Data, meetings: string[], asof: string, vs: Vs): CurveSnapshot {
  const ctx = makeCtx(data, effectiveAsof(data, asof))
  const day = ctx.asof
  const compare = compareDay(data, day, vs)
  const now = curveAt(ctx, day)
  const then = curveAt(ctx, compare).curve
  const curveMove = move(now.curve, then)
  const from = windowStart(day)
  const upper = ctx.at("DFEDTARU", day)
  const lower = ctx.at("DFEDTARL", day)
  const moves = fedMoves(new Map([...data.DFEDTARU].filter(([d]) => d <= day)), meetings, HISTORY_FROM)
  // Episodes come from every move in the data, so Jump to still offers newer ones after jumping back.
  const allMoves = fedMoves(data.DFEDTARU, meetings, HISTORY_FROM)
  return {
    asof: day,
    latest: latestCurveDay(data),
    days: curveDays(data),
    compare,
    vs,
    curve: now.curve,
    curveThen: then,
    filled: now.filled,
    fed: upper === null || lower === null ? null : { upper, lower, mid: (upper + lower) / 2 },
    signals: signals(ctx, compare),
    expectations: expectations(ctx, compare, compareDay(data, day, "1y")),
    fedPath: fedPath(ctx, meetings),
    bills: bills(ctx),
    longEnd: longEnd(ctx, now.curve, seriesPoints(ctx, "THREEFYTP10", from)),
    belly: belly(ctx, compare, now.curve, flyPoints(ctx, from)),
    move: curveMove,
    steepener: steepener(ctx, compare, day, curveMove),
    steepenerRef: steepenerRef(ctx),
    stir: stir(ctx),
    moves,
    episodes: episodes(allMoves),
    nextMeeting: nextMeeting(day, meetings),
    history: history(ctx),
  }
}

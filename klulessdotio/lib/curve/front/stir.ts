import { fmtDay, plural } from "../copy/format"
import { moveCount, pricedSide, type PricedSide } from "../math"
import { roundAway } from "../num"
import type { CurveSnapshot, Point, StirRow } from "../types"
import { lowPoint, movesIn, sliceWindow, type DayRange } from "./window"

export type StirBar = { month: string; kind: "up" | "down" | "unknown"; value: number }

/** Delivered minus priced for each month; months a year has not yet judged are "unknown". */
export function stirBars(rows: readonly StirRow[]): StirBar[] {
  return rows.map((r) =>
    r.surprise === null ? { month: r.month, kind: "unknown", value: 0 } : { month: r.month, kind: r.surprise >= 0 ? "up" : "down", value: r.surprise },
  )
}

/**
 * The spec's fixed teaching example (one of its two allowed): the 2026 oil shock, when the 2Y rose about 155bp
 * while the Fed hiked 25bp on 16 Sep. Only the year is fixed here; every number is read from history.
 */
export const OIL_SHOCK: DayRange = { from: "2026-01-01", to: "2026-12-31" }
/** Fixed for the same example: dollars per bp on $10m of 2Y notes, the teaching DV01. */
export const DV01_PER_10M = 1900

export type OilShock = { entry: string; entryBp: number; riseBp: number; pnl: string; fedBp: number }

const PRICED_WORD: Record<PricedSide, string> = { hike: "Hikes priced", cut: "Cuts priced", hold: "No change priced" }

const valueOn = (points: readonly Point[], day: string) => points.find(([d]) => d === day)?.[1]

/** The Fed midpoint on a day, from the target range history. */
export function fedMidOn(s: CurveSnapshot, day: string): number | null {
  const upper = valueOn(s.history.fedUpper, day)
  const lower = valueOn(s.history.fedLower, day)
  return upper === undefined || lower === undefined ? null : (upper + lower) / 2
}

/** The 2Y's low in the shock year, the high after it, and the Fed moves between. Null until all of it is in history. */
export function oilShock(s: CurveSnapshot): OilShock | null {
  const year = sliceWindow(s.history.twoY, OIL_SHOCK)
  const low = lowPoint(year)
  if (!low) return null
  const peak = year.filter(([d]) => d > low[0]).reduce<Point | null>((hi, p) => (hi === null || p[1] > hi[1] ? p : hi), null)
  const mid = fedMidOn(s, low[0])
  const moves = peak ? movesIn(s.moves, { from: low[0], to: peak[0] }) : []
  if (!peak || mid === null || moves.length === 0) return null
  const riseBp = roundAway((peak[1] - low[1]) * 100)
  const dollars = roundAway((riseBp * DV01_PER_10M) / 1000)
  const entryBp = (low[1] - mid) * 100
  return {
    entry: `${fmtDay(low[0], s.asof)}: 2Y ${low[1].toFixed(2)}%, Fed ${mid.toFixed(2)}%. ${PRICED_WORD[pricedSide(entryBp)]}.`,
    entryBp,
    riseBp,
    pnl: `${dollars < 0 ? "−" : "+"}$${Math.abs(dollars)}k`,
    fedBp: moves.reduce((sum, m) => sum + m.bp, 0),
  }
}

/** Today's pricing as a trade, and whether it is the other side of the walkthrough's entry. */
export function todaySide(vsFed: number, entryVsFed: number): { title: string; text: string } {
  const n = moveCount(vsFed)
  if (n === 0) return { title: "Today", text: "No change is priced. A view either way is the trade." }
  const k = Math.abs(n)
  const what = `${k} ${plural(k, n > 0 ? "hike" : "cut")} ${k === 1 ? "is" : "are"} priced`
  const entry = pricedSide(entryVsFed)
  const flipped = entry !== "hold" && entry !== (n > 0 ? "hike" : "cut")
  return {
    title: flipped ? "Today it's the other side" : "Today",
    text: `About ${what}. If you expect fewer, ${n > 0 ? "buying" : "selling"} the 2Y is the trade.`,
  }
}

export type StirMonth = { month: string; label: string; surprise: number }
export type StirRead = { latest: StirMonth | null; biggestUp: StirMonth | null; biggestDown: StirMonth | null }

const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
const monthLabel = (month: string) => `${MONTH_NAMES[Number(month.slice(5, 7)) - 1]} ${month.slice(0, 4)}`

/** The latest month a year has judged, and the largest surprise each way, for the read panel beside the chart. */
export function stirRead(rows: readonly StirRow[]): StirRead {
  const judged = rows
    .filter((r): r is StirRow & { surprise: number } => r.surprise !== null && Number.isFinite(r.surprise))
    .map((r) => ({ month: r.month, label: monthLabel(r.month), surprise: r.surprise }))
  const pick = (better: (a: StirMonth, b: StirMonth) => boolean) =>
    judged.reduce<StirMonth | null>((best, m) => (best === null || better(m, best) ? m : best), null)
  const up = pick((a, b) => a.surprise > b.surprise)
  const down = pick((a, b) => a.surprise < b.surprise)
  return {
    latest: judged.length > 0 ? judged[judged.length - 1] : null,
    biggestUp: up && up.surprise > 0 ? up : null,
    biggestDown: down && down.surprise < 0 ? down : null,
  }
}

import { fmtDay, plural } from "../copy/format"
import { settle } from "../num"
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

const PRICED_BP = 12.5
const STEP_BP = 25

export type OilShock = { entry: string; entryBp: number; riseBp: number; pnl: string; fedBp: number }

function pricedWord(bp: number): string {
  if (bp <= -PRICED_BP) return "Cuts priced"
  if (bp >= PRICED_BP) return "Hikes priced"
  return "No change priced"
}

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
  const riseBp = Math.round(settle((peak[1] - low[1]) * 100))
  const dollars = Math.round((riseBp * DV01_PER_10M) / 1000)
  const entryBp = (low[1] - mid) * 100
  return {
    entry: `${fmtDay(low[0], s.asof)}: 2Y ${low[1].toFixed(2)}%, Fed ${mid.toFixed(2)}%. ${pricedWord(entryBp)}.`,
    entryBp,
    riseBp,
    pnl: `${dollars < 0 ? "−" : "+"}$${Math.abs(dollars)}k`,
    fedBp: moves.reduce((sum, m) => sum + m.bp, 0),
  }
}

/** Today's pricing as a trade, and whether it is the other side of the walkthrough's entry. */
export function todaySide(vsFed: number, entryVsFed: number): { title: string; text: string } {
  const n = Math.round(settle(vsFed / STEP_BP))
  if (n === 0) return { title: "Today", text: "No change is priced. A view either way is the trade." }
  const k = Math.abs(n)
  const what = `${k} ${plural(k, n > 0 ? "hike" : "cut")} ${k === 1 ? "is" : "are"} priced`
  const flipped = Math.abs(entryVsFed) >= PRICED_BP && Math.sign(entryVsFed) !== Math.sign(n)
  return {
    title: flipped ? "Today it's the other side" : "Today",
    text: `About ${what}. If you expect fewer, ${n > 0 ? "buying" : "selling"} the 2Y is the trade.`,
  }
}

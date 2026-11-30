import { ordinal } from "./copy/format"
import { RULE_ENTER_HIGH, RULE_ENTER_LOW, RULE_LEAVE_HIGH, RULE_LEAVE_LOW, segmentOf, type Segment } from "./math"
import { HISTORY_YEARS } from "./snapshot/signals"
import { roundAway } from "./num"
import type { TimeframeId } from "./timeframes"
import type { SpreadName, Tenor } from "./types"

/** A bp value with a sign and no unit: +24, −23 (U+2212), 0. */
export function signed(bp: number): string {
  const n = roundAway(bp)
  return n === 0 ? "0" : `${n > 0 ? "+" : "−"}${Math.abs(n)}`
}

export const SEGMENT_VAR: Record<Segment, string> = { front: "var(--curve-front)", belly: "var(--curve-belly)", long: "var(--curve-long)" }

export const TENOR_ORDER: readonly Tenor[] = ["1M", "3M", "6M", "1Y", "2Y", "3Y", "5Y", "7Y", "10Y", "20Y", "30Y"]

export const SPREAD_ROWS: readonly SpreadName[] = ["2s10s", "2s30s", "3m30s", "5s30s"]

export { segmentOf }

/** The six move types, with one plain line each. Parallel moves have no tile. */
export const MOVE_TILES: readonly { name: string; text: string }[] = [
  { name: "Bull steepener", text: "Yields fall, the short end most. Often the Fed cutting." },
  { name: "Bull flattener", text: "Yields fall, the long end most. Growth worries." },
  { name: "Bear steepener", text: "Yields rise, the long end most. Inflation or supply worries." },
  { name: "Bear flattener", text: "Yields rise, the short end most. The Fed tightening." },
  { name: "Steepening twist", text: "The short end falls while the long end rises." },
  { name: "Flattening twist", text: "The short end rises while the long end falls." },
]

export const TIMEFRAME_LABELS: Record<TimeframeId, { short: string; ago: string }> = {
  "1w": { short: "1W", ago: "1 week ago" },
  "1m": { short: "1M", ago: "1 month ago" },
  "3m": { short: "3M", ago: "3 months ago" },
  ytd: { short: "YTD", ago: "the start of the year" },
  "1y": { short: "1Y", ago: "1 year ago" },
  "5y": { short: "5Y", ago: "5 years ago" },
}

export const SERIES_NAMES = {
  DGS1MO: "Treasury yield, 1 month", DGS3MO: "Treasury yield, 3 months", DGS6MO: "Treasury yield, 6 months",
  DGS1: "Treasury yield, 1 year", DGS2: "Treasury yield, 2 years", DGS3: "Treasury yield, 3 years",
  DGS5: "Treasury yield, 5 years", DGS7: "Treasury yield, 7 years", DGS10: "Treasury yield, 10 years",
  DGS20: "Treasury yield, 20 years", DGS30: "Treasury yield, 30 years",
  DFEDTARU: "Fed target rate, upper", DFEDTARL: "Fed target rate, lower", EFFR: "Effective fed funds rate",
  IORB: "Interest on reserve balances", SOFR: "Secured overnight financing rate",
  DFII10: "10-year real yield", T10YIE: "10-year breakeven inflation", T5YIFR: "5-year, 5-year forward inflation",
  THREEFYTP10: "10-year term premium (Kim and Wright)",
} as const satisfies Record<import("./types").SeriesId, string>

export const METHOD_NOTES: readonly { title: string; text: string }[] = [
  { title: "Forwards", text: "Forward rates chain the par yields with annual compounding. That is an approximation, not a traded price." },
  { title: "Percentiles", text: `Each signal is ranked against the last ${HISTORY_YEARS} years of daily history. A label turns on at the ${ordinal(RULE_ENTER_HIGH)} percentile or above and off below the ${ordinal(RULE_LEAVE_HIGH)}; the low label turns on at the ${ordinal(RULE_ENTER_LOW)} or below and off above the ${ordinal(RULE_LEAVE_LOW)}.` },
  { title: "What the market expects", text: "Near months include bill supply, so the front slices can drift from the Fed path for reasons other than policy." },
  { title: "Term premium", text: "The term premium is a model estimate (Kim and Wright), revised as the model refits. It is not observed." },
]

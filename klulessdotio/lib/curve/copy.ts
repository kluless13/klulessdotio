import { addDays, monthYear } from "./dates"
import { moveCount, pricedSide } from "./math"
import { formatNum, roundAway } from "./num"
import { windowStart } from "./snapshot/signals"
import type { CurveSnapshot, Signal, Steepener } from "./types"
import { bp, dayShare, finite, fmtDay, fmtDayMonth, fmtFullDay, lowerFirst, ordinal, plural, rate } from "./copy/format"

export type CurveCopy = {
  frontRead: string | null
  bellyRead: string | null
  longRead: string | null
  billsRead: string | null
  meetingChip: string | null
  expectHeadline: string | null
  expectSub: string | null
  fedPricing: string | null
  oneYearAgoRead: string | null
  moveTitle: string | null
  moveRead: string | null
  steepenerNow: string | null
  steepenerRef: string | null
  compareCaption: string
  /** The Method footer's line on the bills span, or null once SOFR covers the whole window. */
  billsMethod: string | null
  since: { front: string | null; belly: string | null; long: string | null; bills: string | null }
}

const HORIZON = "the next 2 years"
const LOOKBACK = "the last 10 years"
// A series whose first point lands within this many days of the window start covers the window: weekends and holidays.
const WINDOW_SLACK_DAYS = 7

/** "since Apr 2018" when the bills history starts inside the 10-year window, as SOFR does; null once it covers the window. */
function billsSpan(from: string | null | undefined, asof: string): string | null {
  if (!from || from <= addDays(windowStart(asof), WINDOW_SLACK_DAYS)) return null
  return `since ${monthYear(from)}`
}

function sinceText(sig: Signal | null, asof: string): string | null {
  if (!sig || !sig.since) return null
  return `${sig.label} since ${fmtDay(sig.since, asof)}`
}

const sentence = (text: string | null): string => (text ? ` ${text}.` : "")

// "74bp above" / "16bp below"; "level with" at zero.
function gap(value: number, above: string, below: string): string {
  return roundAway(value) === 0 ? "level with" : `${bp(value)} ${value > 0 ? above : below}`
}

function frontRead(s: CurveSnapshot): string | null {
  const sig = s.signals.front
  if (!sig || !s.fed || !finite(sig.value) || !finite(sig.pct)) return null
  const where = gap(sig.value, "above", "below")
  const head = `The 2Y sits ${where} the Fed's ${rate(s.fed.mid)} midpoint, ${dayShare(sig.pct)} in ${LOOKBACK}.`
  return head + sentence(sinceText(sig, s.asof))
}

// The fly is 2·5Y − 2Y − 10Y, twice the 5Y's gap to the average of its wings, so the sentence reads half of it.
function bellyRead(s: CurveSnapshot): string | null {
  const sig = s.signals.belly
  if (!finite(sig.value) || !finite(sig.pct)) return null
  const half = sig.value / 2
  const rel = roundAway(half) === 0 ? "the same as" : `${bp(half)} ${half > 0 ? "more" : "less"} than`
  return `The 5Y yields ${rel} the average of the 2Y and 10Y. That's the ${ordinal(roundAway(sig.pct))} percentile of ${LOOKBACK}: ${lowerFirst(sig.label)}.`
}

function longRead(s: CurveSnapshot): string | null {
  const sig = s.signals.long
  if (!sig || !finite(sig.value) || !finite(sig.pct)) return null
  const head = `The 10Y term premium is ${rate(sig.value)}, ${dayShare(sig.pct)} in ${LOOKBACK}.`
  return head + sentence(sinceText(sig, s.asof))
}

function billsRead(s: CurveSnapshot): string | null {
  const sig = s.signals.bills
  if (!sig || !finite(sig.value) || !finite(sig.pct)) return null
  const where = gap(sig.value, "above", "below")
  const span = billsSpan(s.bills?.from, s.asof) ?? `in ${LOOKBACK}`
  const head = `The 1M bill yields ${where} SOFR, ${dayShare(sig.pct)} ${span}.`
  return head + sentence(sinceText(sig, s.asof))
}

function billsMethod(s: CurveSnapshot): string | null {
  const span = billsSpan(s.bills?.from, s.asof)
  return span ? `Bills vs SOFR is ranked ${span}, when SOFR data begins.` : null
}

const CHIP_WORD = { hike: "Hike", cut: "Cut", hold: "Hold" } as const

function meetingChip(s: CurveSnapshot): string | null {
  const slice = s.expectations?.path.find((p) => p.key === "m1to3")
  if (!s.nextMeeting || !slice || !finite(slice.vsFed)) return null
  const word = CHIP_WORD[pricedSide(slice.vsFed)]
  return `${word} priced for ${fmtDayMonth(s.nextMeeting)}`
}

// Net 25bp steps priced over the 2-year horizon, from the 1Y1Y rate vs the Fed midpoint.
function steps(vsFed: number | null | undefined): number | null {
  return finite(vsFed) ? moveCount(vsFed) : null
}

function fedPricing(s: CurveSnapshot): string | null {
  const n = steps(s.fedPath?.oneYOneYVsFed)
  if (n === null) return null
  if (n === 0) return `No change priced over ${HORIZON}.`
  const k = Math.abs(n)
  return n > 0
    ? `About ${k} more 25bp ${plural(k, "hike")} over ${HORIZON}.`
    : `About ${k} 25bp ${plural(k, "cut")} over ${HORIZON}.`
}

function oneYearAgoRead(s: CurveSnapshot): string | null {
  const n = steps(s.expectations?.yearAgo?.path.find((p) => p.key === "y2")?.vsFed)
  if (n === null) return null
  if (n === 0) return `A year ago the curve priced no change over ${HORIZON}.`
  const k = Math.abs(n)
  return `A year ago the curve priced about ${k} 25bp ${plural(k, n > 0 ? "hike" : "cut")} over ${HORIZON}.`
}

function moveRead(s: CurveSnapshot): string | null {
  const sp = s.move.spreads["2s10s"]
  if (!finite(sp.now) || !finite(sp.change)) return null
  const level = formatNum(sp.now, "bp")
  if (roundAway(sp.change) === 0) return `The 2s10s spread was unchanged, at ${level}.`
  return `The 2s10s spread ${sp.change > 0 ? "rose" : "fell"} ${bp(sp.change)}, to ${level}.`
}

function steepenerText(st: Steepener | null): string | null {
  if (!st) return null
  return st.warning ? "Warning · steepening twist" : `No warning · ${lowerFirst(st.class)}`
}

export function copy(s: CurveSnapshot): CurveCopy {
  return {
    frontRead: frontRead(s),
    bellyRead: bellyRead(s),
    longRead: longRead(s),
    billsRead: billsRead(s),
    meetingChip: meetingChip(s),
    expectHeadline: s.expectations?.headline ?? null,
    expectSub: s.expectations ? "priced within a year" : null,
    fedPricing: fedPricing(s),
    oneYearAgoRead: oneYearAgoRead(s),
    moveTitle: s.move.class ? `A ${lowerFirst(s.move.class)}` : null,
    moveRead: moveRead(s),
    steepenerNow: steepenerText(s.steepener),
    steepenerRef: steepenerText(s.steepenerRef),
    compareCaption: `vs ${fmtFullDay(s.compare)} · dashed lines show then`,
    billsMethod: billsMethod(s),
    since: {
      front: sinceText(s.signals.front, s.asof),
      belly: sinceText(s.signals.belly, s.asof),
      long: sinceText(s.signals.long, s.asof),
      bills: sinceText(s.signals.bills, s.asof),
    },
  }
}

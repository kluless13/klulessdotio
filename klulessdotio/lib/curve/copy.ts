import type { CurveSnapshot, Signal, Steepener } from "./types"
import { bp, finite, fmtDay, fmtFullDay, lowerFirst, ordinal, plural, rate } from "./copy/format"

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
  blockChain: { left: string; right: string; result: string }
  compareCaption: string
  since: { front: string | null; belly: string | null; long: string | null; bills: string | null }
}

const HORIZON = "the next 2 years"
const LOOKBACK = "the last 10 years"
const HIKE_STEP_BP = 25

function sinceText(sig: Signal | null, asof: string): string | null {
  if (!sig || !sig.since) return null
  return `${sig.label} since ${fmtDay(sig.since, asof)}`
}

const sentence = (text: string | null): string => (text ? ` ${text}.` : "")

// "74bp above" / "16bp below"; "level with" at zero.
function gap(value: number, above: string, below: string): string {
  return Math.round(value) === 0 ? "level with" : `${bp(value)} ${value > 0 ? above : below}`
}

function frontRead(s: CurveSnapshot): string | null {
  const sig = s.signals.front
  if (!sig || !s.fed || !finite(sig.value) || !finite(sig.pct)) return null
  const where = gap(sig.value, "above", "below")
  const head = `The 2Y sits ${where} the Fed's ${rate(s.fed.mid)} midpoint, ${sig.value >= 0 ? "higher" : "lower"} than ${Math.round(sig.pct)}% of days in ${LOOKBACK}.`
  return head + sentence(sinceText(sig, s.asof))
}

function bellyRead(s: CurveSnapshot): string | null {
  const sig = s.signals.belly
  if (!finite(sig.value) || !finite(sig.pct)) return null
  const rel = Math.round(sig.value) === 0 ? "the same as" : `${bp(sig.value)} ${sig.value > 0 ? "more" : "less"} than`
  return `The 5Y yields ${rel} the average of the 2Y and 10Y. That's the ${ordinal(Math.round(sig.pct))} percentile of ${LOOKBACK}: ${lowerFirst(sig.label)}.`
}

function longRead(s: CurveSnapshot): string | null {
  const sig = s.signals.long
  if (!sig || !finite(sig.value) || !finite(sig.pct)) return null
  const head = `The 10Y term premium is ${rate(sig.value)}, ${sig.pct >= 50 ? "higher" : "lower"} than ${Math.round(sig.pct)}% of days in ${LOOKBACK}.`
  return head + sentence(sinceText(sig, s.asof))
}

function billsRead(s: CurveSnapshot): string | null {
  const sig = s.signals.bills
  if (!sig || !finite(sig.value) || !finite(sig.pct)) return null
  const where = gap(sig.value, "above", "below")
  const head = `The 1M bill yields ${where} SOFR, ${sig.pct >= 50 ? "higher" : "lower"} than ${Math.round(sig.pct)}% of days in ${LOOKBACK}.`
  return head + sentence(sinceText(sig, s.asof))
}

const CHIP_THRESHOLD_BP = 12.5

function meetingChip(s: CurveSnapshot): string | null {
  const slice = s.expectations?.path.find((p) => p.key === "m1to3")
  if (!s.nextMeeting || !slice || !finite(slice.vsFed)) return null
  const word = slice.vsFed >= CHIP_THRESHOLD_BP ? "Hike" : slice.vsFed <= -CHIP_THRESHOLD_BP ? "Cut" : "Hold"
  return `${word} priced for ${fmtDay(s.nextMeeting, s.asof)}`
}

// Net 25bp steps priced over the 2-year horizon, from the 1Y1Y rate vs the Fed midpoint.
function steps(vsFed: number | null | undefined): number | null {
  return finite(vsFed) ? Math.round(vsFed / HIKE_STEP_BP) : null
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
  if (Math.round(sp.change) === 0) return `The 2s10s spread was unchanged, at ${bp(sp.now)}.`
  return `The 2s10s spread ${sp.change > 0 ? "widened" : "narrowed"} ${bp(sp.change)}, to ${bp(sp.now)}.`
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
    blockChain: { left: "5Y spot", right: "5Y5Y", result: "10Y spot" },
    compareCaption: `vs ${fmtFullDay(s.compare)} · dashed lines show then`,
    since: {
      front: sinceText(s.signals.front, s.asof),
      belly: sinceText(s.signals.belly, s.asof),
      long: sinceText(s.signals.long, s.asof),
      bills: sinceText(s.signals.bills, s.asof),
    },
  }
}

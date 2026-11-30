import { fmtDay, ordinal } from "../copy/format"
import { monthYear } from "../dates"
import { formatNum, roundAway } from "../num"
import type { Belly, BellyExample, Signal } from "../types"

export type Outcome = { text: string; verdict: string }

export type Idea = {
  id: string
  pill: string
  saw: string
  /** Null when there is nothing to trade. */
  trade: string | null
  /** Past examples only, and only once 3 months have passed. */
  outcome: Outcome | null
}

type Side = "cheap" | "rich"

const TRADES: Record<Side, string> = {
  cheap: "Buy the 5Y, sell the 2Y and 10Y around it (a butterfly). It pays if the 5Y richens back toward the wings.",
  rich: "Sell the 5Y, buy the 2Y and 10Y around it (a butterfly). It pays if the 5Y cheapens back toward the wings.",
}

const NO_TRADE = "Nothing stretched: no trade until the fly leaves the usual range."

const cap = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1)

function sawText(when: string, tense: "is" | "was", looked: string, fly: number, pct: number, side: Side): string {
  const look = `The 5Y ${looked} ${side} against the 2Y and 10Y.`
  return `${when}: the fly ${tense} ${formatNum(fly, "bp")}, the ${ordinal(roundAway(pct))} percentile. ${look}`
}

/** What happened 3 months after a spell began. A cheap fly falling or a rich fly rising pays. Null without a later reading. */
export function outcomeFor(e: BellyExample): Outcome | null {
  if (!e.after || !Number.isFinite(e.after.fly)) return null
  const change = e.after.fly - e.fly
  const n = Math.abs(roundAway(change))
  const paid = e.kind === "cheap" ? change < 0 : change > 0
  const level = `3 months later the fly was ${formatNum(e.after.fly, "bp")}`
  if (n === 0) return { text: `${level}: it hardly moved.`, verdict: "The trade would have broken even." }
  const move = paid ? "toward usual" : "further away"
  return { text: `${level}: moved ${move} by ${n}bp.`, verdict: `The trade would have ${paid ? "paid" : "lost"}.` }
}

function exampleIdea(e: BellyExample, asof: string): Idea {
  return {
    id: `${e.kind}-${e.day}`,
    pill: `${cap(e.kind)}, ${monthYear(e.day)}`,
    saw: sawText(fmtDay(e.day, asof), "was", "looked", e.fly, e.pct, e.kind),
    trade: TRADES[e.kind],
    outcome: outcomeFor(e),
  }
}

function todayIdea(signal: Signal): Idea {
  const side: Side | null = signal.label === "Cheap" ? "cheap" : signal.label === "Rich" ? "rich" : null
  const finite = Number.isFinite(signal.value) && Number.isFinite(signal.pct)
  if (!side || !finite) return { id: "today", pill: "Today", saw: NO_TRADE, trade: null, outcome: null }
  return { id: "today", pill: "Today", saw: sawText("Today", "is", "looks", signal.value, signal.pct, side), trade: TRADES[side], outcome: null }
}

/** Today from the live signal, then each example found in the data, newest first. */
export function ideasFor(belly: Belly, signal: Signal, asof: string): Idea[] {
  return [todayIdea(signal), ...belly.examples.map((e) => exampleIdea(e, asof))]
}

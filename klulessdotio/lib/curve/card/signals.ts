import { finite, fmtFullDay } from "../copy/format"
import { addDays, monthYear } from "../dates"
import type { Loaded } from "../load"
import { formatNum, type NumFormat } from "../num"
import { readFor, segmentInfo } from "../segments"
import type { Seg } from "../query"
import type { Point, Signal } from "../types"
import type { CardContent, Tone, Visual } from "./types"

export const SITE_LABEL = "1tx.dev/curve"

/** The parts every card shares: the date top right and the footer line. */
export function frame(asof: string): Pick<CardContent, "date" | "footer"> {
  const date = fmtFullDay(asof)
  return { date, footer: `${SITE_LABEL} · ${date} · Source: FRED` }
}

const spark = (points: readonly Point[]): Visual => ({ kind: "spark", values: points.map(([, v]) => v).filter(Number.isFinite) })

const since = (points: readonly Point[], what: string): string | null => (points.length > 0 ? `Since ${monthYear(points[0][0])} · ${what}` : null)

type SignalCard = { tone: Tone; title: string; caption: string; read: string | null; points: readonly Point[]; what: string }

function signalCard(sig: Signal | null, card: SignalCard, format: NumFormat, asof: string): CardContent | null {
  if (!sig || !finite(sig.value)) return null
  return {
    ...frame(asof),
    tone: card.tone,
    title: card.title,
    chip: sig.label || null,
    value: formatNum(sig.value, format),
    caption: card.caption,
    read: card.read,
    note: since(card.points, card.what),
    visual: spark(card.points),
  }
}

// The 2Y minus the Fed's midpoint over the last year, in bp, joined by day.
function twoYOverFed({ snapshot }: Loaded): Point[] {
  const start = addDays(snapshot.asof, -365)
  const { twoY, fedUpper, fedLower } = snapshot.history
  const upper = new Map(fedUpper)
  const lower = new Map(fedLower)
  return twoY
    .filter(([day]) => day > start && day <= snapshot.asof && upper.has(day) && lower.has(day))
    .map(([day, v]): Point => [day, (v - ((upper.get(day) ?? NaN) + (lower.get(day) ?? NaN)) / 2) * 100])
}

const WHAT: Record<Seg, string> = {
  front: "DGS2 minus the Fed target midpoint",
  belly: "5Y minus the average of the 2Y and 10Y",
  long: "FRED THREEFYTP10, Kim–Wright model",
}

/** A segment's signal: the same number, label and read as its strip on the page. */
export function segmentCard(seg: Seg, loaded: Loaded): CardContent | null {
  const { snapshot, copy } = loaded
  const info = segmentInfo(seg)
  const points = seg === "front" ? twoYOverFed(loaded) : seg === "belly" ? snapshot.history.fly : snapshot.history.tp
  const card = { tone: seg, title: `${info.name} signal`, caption: info.stripCaption, read: readFor(copy, seg), points, what: WHAT[seg] }
  return signalCard(snapshot.signals[seg], card, info.format, snapshot.asof)
}

/** The 1-month bill against SOFR. */
export function billsCard({ snapshot, copy }: Loaded): CardContent | null {
  const points = snapshot.history.billSpread
  const card = { tone: "front" as const, title: "Bills vs SOFR", caption: "1-month bill minus SOFR", read: copy.billsRead, points, what: "DGS1MO minus SOFR" }
  return signalCard(snapshot.signals.bills, card, "bp", snapshot.asof)
}

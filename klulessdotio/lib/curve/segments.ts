import type { CurveCopy } from "./copy"
import { ordinal } from "./copy/format"
import { RULE_ENTER_HIGH, RULE_ENTER_LOW, RULE_LEAVE_HIGH, RULE_LEAVE_LOW } from "./math"
import type { Seg } from "./query"
import type { CurveSnapshot, Signal } from "./types"
import { formatNum, type NumFormat } from "@/components/curve/Num"

export type SegmentInfo = {
  seg: Seg
  name: string
  range: string
  /** What the headline number is, beside it on the tab. */
  tabCaption: string
  /** The same, in the signal strip. */
  stripCaption: string
  format: NumFormat
  high: string
  low: string | null
}

export const SEGMENTS: readonly SegmentInfo[] = [
  { seg: "front", name: "Front end", range: "2Y and under", tabCaption: "priced over the Fed", stripCaption: "2Y over the Fed midpoint", format: "bp", high: "Stretched", low: "Stretched low" },
  { seg: "belly", name: "Belly", range: "5Y to 10Y", tabCaption: "5Y vs the 2Y and 10Y", stripCaption: "5Y against the 2Y and 10Y", format: "bp", high: "Cheap", low: "Rich" },
  { seg: "long", name: "Long end", range: "20Y to 30Y", tabCaption: "term premium", stripCaption: "10Y term premium", format: "pct", high: "Stretched", low: "Low" },
]

export const segmentInfo = (seg: Seg): SegmentInfo => SEGMENTS.find((s) => s.seg === seg) ?? SEGMENTS[0]

export const signalFor = (snapshot: CurveSnapshot, seg: Seg): Signal | null => snapshot.signals[seg]

export const readFor = (copy: CurveCopy, seg: Seg): string | null =>
  seg === "front" ? copy.frontRead : seg === "belly" ? copy.bellyRead : copy.longRead

/** "Stretched at the 85th percentile or above. Clears below the 75th." plus the low pair where there is a low label. */
export function ruleLine(info: SegmentInfo): string {
  const high = `${info.high} at the ${ordinal(RULE_ENTER_HIGH)} percentile or above. Clears below the ${ordinal(RULE_LEAVE_HIGH)}.`
  if (!info.low) return high
  return `${high} ${info.low} at the ${ordinal(RULE_ENTER_LOW)} or below. Clears above the ${ordinal(RULE_LEAVE_LOW)}.`
}

// Values sit at x.5 plus float noise (76.4999...), so settle them before rounding.
const settle = (n: number) => Number(n.toFixed(6))

export const alertText = (to: string, value: number, pct: number, format: NumFormat): string =>
  `Became ${to.toLowerCase()} at ${formatNum(settle(value), format)}, ${ordinal(Math.round(pct))} percentile`

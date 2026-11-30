import { LinePath } from "./charts/LinePath"
import { Marker } from "./charts/Marker"
import { linear, niceDomain, sqrtYears, type Point } from "./charts/scale"
import { TENOR_ORDER } from "@/lib/curve/moveView"
import { TENOR_YEARS } from "@/lib/curve/math"
import type { Curve, Tenor } from "@/lib/curve/types"

type Props = { now: Curve; then: Curve }

const W = 360
const H = 120
const PAD = 14

/** The curve now (solid) over the curve then (dashed), with a dot at the 2Y and at the 30Y. */
export function MiniCurve({ now, then }: Props) {
  const all = TENOR_ORDER.flatMap((t) => [now[t], then[t]]).filter(Number.isFinite)
  if (all.length === 0) return null
  const x = sqrtYears(30, [PAD, W - PAD])
  const y = linear(niceDomain(all, 0.5), [H - PAD, PAD])
  const line = (c: Curve): Point[] => TENOR_ORDER.filter((t) => Number.isFinite(c[t])).map((t) => [x(TENOR_YEARS[t]), y(c[t])])
  const dot = (t: Tenor, color: string) => (Number.isFinite(now[t]) ? <Marker cx={x(TENOR_YEARS[t])} cy={y(now[t])} color={color} r={4} /> : null)
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="curve-mini" aria-hidden="true">
      <LinePath points={line(then)} color="var(--curve-then)" dashed />
      <LinePath points={line(now)} color="var(--curve-ink)" />
      {dot("2Y", "var(--curve-front)")}
      {dot("30Y", "var(--curve-long)")}
    </svg>
  )
}

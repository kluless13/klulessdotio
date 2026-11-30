import { timeTicks } from "@/lib/curve/front/ticks"
import { signedInt } from "@/lib/curve/front/expect"
import { dayNumber } from "@/lib/curve/front/window"
import type { Point as DayPoint } from "@/lib/curve/types"
import { Band } from "../charts/Band"
import { LinePath } from "../charts/LinePath"
import { Marker } from "../charts/Marker"
import { linear, niceDomain, type Point } from "../charts/scale"
import { useFitFrame, type Design } from "../charts/fitFrame"
import { BottomLabels, RightAxis, steps } from "./parts"

const DESIGN: Design = { w: 380, h: 150, plot: { left: 4, right: 336, top: 12, bottom: 118 } }
const STEP = 20

/** The 1-month bill minus SOFR in bp over the history the snapshot carries, filled down to zero. */
export function SpreadChart({ points }: { points: readonly DayPoint[] }) {
  const [ref, { W, H, PLOT }] = useFitFrame(DESIGN)
  if (points.length < 2) return null
  const domain = niceDomain([0, ...points.map((p) => p[1])], STEP)
  const xd = linear([dayNumber(points[0][0]), dayNumber(points[points.length - 1][0])], [PLOT.left, PLOT.right])
  const x = (day: string) => xd(dayNumber(day))
  const y = linear(domain, [PLOT.bottom, PLOT.top])
  const line: Point[] = points.map(([d, v]) => [x(d), y(v)])
  const [endX, endY] = line[line.length - 1]
  const ticks = timeTicks(points[0][0], points[points.length - 1][0])
  return (
    <svg ref={ref} viewBox={`0 0 ${W} ${H}`} className="curve-chart-svg curve-spread-chart" role="img" aria-label="1-month bill minus SOFR, bp">
      <RightAxis ticks={steps(domain, STEP).map((t) => ({ pos: y(t), label: signedInt(t) }))} left={PLOT.left} right={PLOT.right} labelX={PLOT.right + 10} zero={y(0)} />
      <Band upper={line} lower={line.map(([px]) => [px, y(0)] as Point)} color="var(--curve-front)" opacity={0.12} />
      <LinePath points={line} color="var(--curve-front)" />
      <Marker cx={endX} cy={endY} color="var(--curve-front)" r={4} />
      <BottomLabels ticks={ticks.map((t) => ({ pos: x(t.day), label: t.label }))} y={H - 6} />
    </svg>
  )
}

import { signedInt } from "@/lib/curve/front/expect"
import { timeTicks } from "@/lib/curve/front/ticks"
import { dayNumber, downsampleWeekly } from "@/lib/curve/front/window"
import type { Point as DayPoint } from "@/lib/curve/types"
import { Band } from "../charts/Band"
import { LinePath } from "../charts/LinePath"
import { Marker } from "../charts/Marker"
import { linear, niceDomain, type Point } from "../charts/scale"
import { useFitFrame, type Design } from "../charts/fitFrame"
import { BottomLabels, RightAxis, steps } from "../front/parts"

type Props = { fly: readonly DayPoint[]; band: readonly [number, number]; markDay?: string | null }

const DESIGN: Design = { w: 660, h: 270, plot: { left: 4, right: 612, top: 12, bottom: 236 } }
const STEP = 20
const NO_DAYS: ReadonlySet<string> = new Set()

/** The 2s5s10s fly in bp with its usual range (the 25th to 75th percentile over 10 years) shaded behind it. */
export function FlyChart({ fly, band, markDay = null }: Props) {
  const [ref, { W, H, PLOT }] = useFitFrame(DESIGN)
  if (fly.length < 2) return <p className="curve-front-empty">No butterfly data yet.</p>
  const bounded = band.every(Number.isFinite)
  const domain = niceDomain([0, ...fly.map((p) => p[1]), ...(bounded ? band : [])], STEP)
  const xd = linear([dayNumber(fly[0][0]), dayNumber(fly[fly.length - 1][0])], [PLOT.left, PLOT.right])
  const y = linear(domain, [PLOT.bottom, PLOT.top])
  const line: Point[] = downsampleWeekly(fly, NO_DAYS).map(([d, v]) => [xd(dayNumber(d)), y(v)])
  const [endX, endY] = line[line.length - 1]
  const edge = (v: number): Point[] => [[PLOT.left, y(v)], [PLOT.right, y(v)]]
  const marked = markDay ? fly.find(([d]) => d === markDay) : undefined
  const ticks = timeTicks(fly[0][0], fly[fly.length - 1][0])
  return (
    <svg ref={ref} viewBox={`0 0 ${W} ${H}`} className="curve-chart-svg curve-fly-chart" role="img" aria-label="The 2s5s10s butterfly in bp against its usual range">
      <RightAxis ticks={steps(domain, STEP).map((t) => ({ pos: y(t), label: signedInt(t) }))} left={PLOT.left} right={PLOT.right} labelX={PLOT.right + 10} zero={y(0)} />
      {bounded ? <Band upper={edge(Math.max(...band))} lower={edge(Math.min(...band))} color="var(--curve-belly)" opacity={0.14} /> : null}
      <LinePath points={line} color="var(--curve-belly)" />
      {marked ? (
        <g className="curve-fly-mark" aria-hidden="true">
          <line className="curve-mark-line" x1={xd(dayNumber(marked[0]))} x2={xd(dayNumber(marked[0]))} y1={PLOT.top} y2={PLOT.bottom} />
          <circle cx={xd(dayNumber(marked[0]))} cy={y(marked[1])} r={4} fill="var(--curve-ink)" stroke="var(--curve-surface)" strokeWidth={2} />
        </g>
      ) : null}
      <Marker cx={endX} cy={endY} color="var(--curve-belly)" r={4.5} />
      <BottomLabels ticks={ticks.map((t) => ({ pos: xd(dayNumber(t.day)), label: t.label }))} y={H - 8} edges={{ left: PLOT.left, right: PLOT.right }} />
    </svg>
  )
}

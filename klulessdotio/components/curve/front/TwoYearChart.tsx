import { addDays } from "@/lib/curve/dates"
import { placeLabels, type ChartNote } from "@/lib/curve/front/annotations"
import { timeTicks } from "@/lib/curve/front/ticks"
import { dayNumber, downsampleWeekly, stepPoints } from "@/lib/curve/front/window"
import type { Point as DayPoint } from "@/lib/curve/types"
import { Band } from "../charts/Band"
import { LinePath } from "../charts/LinePath"
import { Marker } from "../charts/Marker"
import { linear, niceDomain, type Point } from "../charts/scale"
import { BottomLabels, RightAxis, steps } from "./parts"

type Props = { twoY: readonly DayPoint[]; upper: readonly DayPoint[]; lower: readonly DayPoint[]; notes: readonly ChartNote[]; motionKey: string }

const W = 760
const H = 300
const PLOT = { left: 8, right: 700, top: 24, bottom: 266 } as const
const ROW_H = 16
// A window that opens on 2 Jan still gets its "Jan" label.
const TICK_SLACK_DAYS = 7

type Frame = { x: (day: string) => number; y: (rate: number) => number; ticks: number[] }

// About four to six gridlines whatever the window.
function stepFor(span: number): number {
  if (span > 3) return 1
  if (span > 1.2) return 0.5
  return 0.25
}

function frame({ twoY, upper, lower }: Props): Frame {
  const values = [...twoY, ...upper, ...lower].map((p) => p[1])
  const span = values.length > 0 ? Math.max(...values) - Math.min(...values) : 0
  const step = stepFor(span)
  const domain = niceDomain(values, step)
  const ends = [dayNumber(twoY[0][0]), dayNumber(twoY[twoY.length - 1][0])] as const
  const x = linear(ends, [PLOT.left, PLOT.right])
  return { x: (day) => x(dayNumber(day)), y: linear(domain, [PLOT.bottom, PLOT.top]), ticks: steps(domain, step) }
}

const toXY = (points: readonly DayPoint[], f: Frame): Point[] => points.map(([d, v]) => [f.x(d), f.y(v)])

function Notes({ notes, f }: { notes: readonly ChartNote[]; f: Frame }) {
  const xs = notes.map((n) => f.x(n.day))
  const placed = placeLabels(notes.map((n, i) => ({ x: xs[i], text: n.text })), PLOT.right)
  return (
    <g className="curve-mark" aria-hidden="true">
      {notes.map((n, i) => {
        const p = placed[i]
        return (
          <g key={`${n.kind}-${n.day}`}>
            <line className="curve-mark-line" x1={xs[i]} x2={xs[i]} y1={PLOT.top} y2={PLOT.bottom} />
            {p ? (
              <text className="curve-mark-text" x={xs[i] + (p.anchor === "start" ? 6 : -6)} y={PLOT.top + 12 + p.row * ROW_H} textAnchor={p.anchor}>
                {n.text}
              </text>
            ) : null}
          </g>
        )
      })}
    </g>
  )
}

/** "Fed target range", centred inside the band where the line is least likely to cross it. */
function FedLabel({ lower }: { lower: readonly Point[] }) {
  const mid = (PLOT.left + PLOT.right) / 2
  const at = lower.reduce((best, p) => (Math.abs(p[0] - mid) < Math.abs(best[0] - mid) ? p : best))
  return (
    <text className="curve-chart-label" x={mid} y={at[1] - 6} textAnchor="middle">
      Fed target range
    </text>
  )
}

/** The 2Y over the window against the Fed's target range, with its low and every Fed move marked. */
export function TwoYearChart(props: Props) {
  if (props.twoY.length < 2) return <p className="curve-front-empty">No 2Y data in this range.</p>
  const f = frame(props)
  const keep = new Set(props.notes.map((n) => n.day))
  const line = toXY(downsampleWeekly(props.twoY, keep), f)
  const upper = toXY(stepPoints(props.upper), f)
  const lower = toXY(stepPoints(props.lower), f)
  const [endX, endY] = line[line.length - 1]
  const first = props.twoY[0][0]
  const last = props.twoY[props.twoY.length - 1][0]
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="curve-chart-svg curve-twoy-chart" role="img" aria-label="The 2Y yield against the Fed target range">
      <RightAxis ticks={f.ticks.map((t) => ({ pos: f.y(t), label: `${t.toFixed(2)}%` }))} left={PLOT.left} right={PLOT.right} labelX={PLOT.right + 10} />
      {upper.length > 0 && lower.length > 0 ? (
        <g className="curve-fed-range">
          <Band upper={upper} lower={lower} color="var(--curve-ink)" opacity={0.08} />
          <FedLabel lower={lower} />
        </g>
      ) : null}
      <Notes notes={props.notes} f={f} />
      <LinePath key={props.motionKey} points={line} color="var(--curve-front)" />
      <Marker cx={endX} cy={endY} color="var(--curve-front)" r={4.5} />
      <BottomLabels ticks={timeTicks(addDays(first, -TICK_SLACK_DAYS), last).map((t) => ({ pos: Math.max(PLOT.left, f.x(t.day)), label: t.label }))} y={H - 10} edges={{ left: PLOT.left, right: PLOT.right }} />
    </svg>
  )
}

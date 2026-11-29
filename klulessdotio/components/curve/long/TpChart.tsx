import { addDays } from "@/lib/curve/dates"
import type { ChartNote } from "@/lib/curve/front/annotations"
import { timeTicks } from "@/lib/curve/front/ticks"
import { dayNumber, downsampleWeekly, type DayRange } from "@/lib/curve/front/window"
import type { Point as DayPoint } from "@/lib/curve/types"
import { fmtFullDay } from "@/lib/curve/copy/format"
import { STEEPENER_REF } from "@/lib/curve/snapshot/sections"
import { LinePath } from "../charts/LinePath"
import { Marker } from "../charts/Marker"
import { linear, niceDomain, type Point } from "../charts/scale"
import { NoteMarks } from "../front/NoteMarks"
import { useFitFrame, type Design, type Plot } from "../charts/fitFrame"
import { BottomLabels, RightAxis, steps } from "../front/parts"

type Props = { tp: readonly DayPoint[]; notes: readonly ChartNote[]; shade: DayRange | null; shadeText: string | null }

const DESIGN: Design = { w: 640, h: 270, plot: { left: 4, right: 570, top: 12, bottom: 236 } }
/** The design plot box, as the Paper board draws it. */
export const PLOT = DESIGN.plot
const STEP = 0.5
const TICK_SLACK_DAYS = 7
const NO_DAYS: ReadonlySet<string> = new Set()

/** Maps a day to x for a series running from `first` to `last`. */
export function tpX(first: string, last: string, plot: Plot = PLOT): (day: string) => number {
  const xd = linear([dayNumber(first), dayNumber(last)], [plot.left, plot.right])
  return (day) => xd(dayNumber(day))
}

/** The 10Y term premium over the window, with the fixed teaching window shaded and each Fed move in view marked. */
export function TpChart({ tp, notes, shade, shadeText }: Props) {
  const [ref, { W, H, PLOT }] = useFitFrame(DESIGN)
  if (tp.length < 2) return <p className="curve-front-empty">No term premium data in this range.</p>
  const first = tp[0][0]
  const last = tp[tp.length - 1][0]
  const domain = niceDomain([0, ...tp.map((p) => p[1])], STEP)
  const x = tpX(first, last, PLOT)
  const y = linear(domain, [PLOT.bottom, PLOT.top])
  const keep = new Set(notes.map((n) => n.day))
  const line: Point[] = downsampleWeekly(tp, keep).map(([d, v]) => [x(d), y(v)])
  const [endX, endY] = line[line.length - 1]
  const left = shade ? Math.max(PLOT.left, x(shade.from)) : 0
  const right = shade ? Math.min(PLOT.right, x(shade.to)) : 0
  return (
    <svg ref={ref} viewBox={`0 0 ${W} ${H}`} className="curve-chart-svg curve-tp-chart" role="img" aria-label={`The 10-year term premium, with ${fmtFullDay(STEEPENER_REF.from)} to ${fmtFullDay(STEEPENER_REF.to)} shaded`}>
      <RightAxis ticks={steps(domain, STEP).map((t) => ({ pos: y(t), label: `${t.toFixed(2)}%` }))} left={PLOT.left} right={PLOT.right} labelX={PLOT.right + 10} zero={y(0)} />
      {shade ? (
        <g aria-hidden="true">
          <rect className="curve-shade" x={left} y={PLOT.top} width={Math.max(0, right - left)} height={PLOT.bottom - PLOT.top} />
          {shadeText ? (
            <text className="curve-chart-label" x={left + 6} y={PLOT.bottom - 8}>
              {shadeText}
            </text>
          ) : null}
        </g>
      ) : null}
      <NoteMarks notes={notes} x={x} top={PLOT.top} bottom={PLOT.bottom} left={PLOT.left} right={PLOT.right} />
      <LinePath points={line} color="var(--curve-long)" />
      <Marker cx={endX} cy={endY} color="var(--curve-long)" r={4.5} />
      <BottomLabels ticks={timeTicks(addDays(first, -TICK_SLACK_DAYS), last).map((t) => ({ pos: Math.max(PLOT.left, x(t.day)), label: t.label }))} y={H - 8} edges={{ left: PLOT.left, right: PLOT.right }} />
    </svg>
  )
}

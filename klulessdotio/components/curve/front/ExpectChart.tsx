import { fmtDayMonth } from "@/lib/curve/copy/format"
import { daysBetween } from "@/lib/curve/dates"
import type { ExpectSlice } from "@/lib/curve/types"
import { Band } from "../charts/Band"
import { LinePath } from "../charts/LinePath"
import { linear, niceDomain, sqrtYears, type Point } from "../charts/scale"
import { BottomLabels, RightAxis, steps } from "./parts"

type Props = {
  path: readonly ExpectSlice[]
  yearAgo: readonly ExpectSlice[] | null
  fed: { upper: number; lower: number; mid: number }
  asof: string
  nextMeeting: string | null
}

const W = 760
const H = 300
const PLOT = { left: 8, right: 698, top: 24, bottom: 260 } as const
const MAX_YEARS = 3
const STEP = 0.5
const X_TICKS: readonly [number, string][] = [[0, "Now"], [0.25, "3M"], [0.5, "6M"], [1, "1Y"], [2, "2Y"], [3, "3Y"]]

type Frame = { x: (years: number) => number; y: (rate: number) => number; ticks: number[] }

function frame(props: Props): Frame {
  const rates = [...props.path, ...(props.yearAgo ?? [])].map((s) => s.rate)
  const domain = niceDomain([...rates, props.fed.upper, props.fed.lower], STEP)
  return { x: sqrtYears(MAX_YEARS, [PLOT.left, PLOT.right]), y: linear(domain, [PLOT.bottom, PLOT.top]), ticks: steps(domain, STEP) }
}

/** Each slice as a flat step from its start to its end. */
const stepLine = (path: readonly ExpectSlice[], f: Frame): Point[] => path.flatMap((s) => [[f.x(s.from), f.y(s.rate)], [f.x(s.to), f.y(s.rate)]] as Point[])

function agoWord(path: readonly ExpectSlice[]): string {
  const y2 = path.find((s) => s.key === "y2")?.vsFed ?? 0
  return y2 <= -12.5 ? "cuts priced" : y2 >= 12.5 ? "hikes priced" : "no change priced"
}

function Meeting({ f, asof, day }: { f: Frame; asof: string; day: string }) {
  const years = daysBetween(asof, day) / 365
  if (years <= 0 || years > MAX_YEARS) return null
  const x = f.x(years)
  return (
    <g className="curve-mark">
      <line className="curve-mark-line" x1={x} x2={x} y1={PLOT.top} y2={PLOT.bottom} />
      <text className="curve-mark-text" x={x + 6} y={PLOT.top + 12}>
        Next FOMC · {fmtDayMonth(day)}
      </text>
    </g>
  )
}

function FedRange({ f, fed }: { f: Frame; fed: Props["fed"] }) {
  const top = f.y(fed.upper)
  return (
    <g>
      <rect className="curve-fed-band" x={PLOT.left} y={top} width={PLOT.right - PLOT.left} height={f.y(fed.lower) - top} />
      <line className="curve-fed-mid" x1={PLOT.left} x2={PLOT.right} y1={f.y(fed.mid)} y2={f.y(fed.mid)} />
      <text className="curve-chart-label" x={PLOT.right - 6} y={f.y(fed.lower) - 6} textAnchor="end">
        Fed target range today
      </text>
    </g>
  )
}

function YearAgo({ f, path }: { f: Frame; path: readonly ExpectSlice[] }) {
  const low = path.reduce((a, b) => (b.rate < a.rate ? b : a))
  const below = f.y(low.rate) + 18
  const labelY = below > PLOT.bottom - 4 ? f.y(low.rate) - 8 : below
  return (
    <g className="curve-expect-ago">
      <LinePath points={stepLine(path, f)} color="var(--curve-then)" dashed />
      <text className="curve-chart-label" x={(f.x(low.from) + f.x(low.to)) / 2} y={labelY} textAnchor="middle">
        1 year ago: {agoWord(path)}
      </text>
    </g>
  )
}

/** The six slices priced now as a step path against the Fed's range today, with the year-ago path dashed. */
export function ExpectChart(props: Props) {
  const f = frame(props)
  const now = stepLine(props.path, f)
  const midY = f.y(props.fed.mid)
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="curve-chart-svg curve-expect-chart" role="img" aria-label="Short rates priced over the next three years against the Fed today">
      <RightAxis ticks={f.ticks.map((t) => ({ pos: f.y(t), label: `${t.toFixed(2)}%` }))} left={PLOT.left} right={PLOT.right} labelX={PLOT.right + 10} />
      <FedRange f={f} fed={props.fed} />
      {props.yearAgo ? <YearAgo f={f} path={props.yearAgo} /> : null}
      <Band upper={now} lower={now.map(([x]) => [x, midY] as Point)} color="var(--curve-front)" opacity={0.12} />
      <LinePath points={now} color="var(--curve-front)" />
      {props.path.slice(1).map((s) => (
        <text key={s.key} className="curve-step-label" x={(f.x(s.from) + f.x(s.to)) / 2} y={f.y(s.rate) - 10} textAnchor="middle">
          {s.rate.toFixed(2)}%
        </text>
      ))}
      {props.nextMeeting ? <Meeting f={f} asof={props.asof} day={props.nextMeeting} /> : null}
      <BottomLabels ticks={X_TICKS.map(([t, label]) => ({ pos: f.x(t), label }))} y={H - 14} edges={{ left: PLOT.left, right: PLOT.right }} />
    </svg>
  )
}

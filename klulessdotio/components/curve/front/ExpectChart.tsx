import { fmtDayMonth } from "@/lib/curve/copy/format"
import { agoWord } from "@/lib/curve/front/expect"
import { daysBetween } from "@/lib/curve/dates"
import type { ExpectSlice } from "@/lib/curve/types"
import { Band } from "../charts/Band"
import { LinePath } from "../charts/LinePath"
import { linear, niceDomain, sqrtYears, type Point } from "../charts/scale"
import { useFitFrame, type Design, type Plot } from "../charts/fitFrame"
import { BottomLabels, RightAxis, steps } from "./parts"

type Props = {
  path: readonly ExpectSlice[]
  yearAgo: readonly ExpectSlice[] | null
  fed: { upper: number; lower: number; mid: number }
  asof: string
  nextMeeting: string | null
}

const DESIGN: Design = { w: 760, h: 300, plot: { left: 8, right: 698, top: 24, bottom: 260 } }
const MAX_YEARS = 3
const STEP = 0.5
const X_TICKS: readonly [number, string][] = [[0, "Now"], [0.25, "3M"], [0.5, "6M"], [1, "1Y"], [2, "2Y"], [3, "3Y"]]

type Frame = { x: (years: number) => number; y: (rate: number) => number; ticks: number[]; plot: Plot }

// A step label is five mono characters at 12px, about 36 wide and 12 tall.
const LABEL_W = 40
const LABEL_H = 12

type Box = { left: number; right: number; top: number; bottom: number }

const crosses = (a: Box, b: Box) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top

/**
 * Which step labels to draw, given each label's centre (its baseline). Earlier labels win; a label that would touch
 * the last one kept, or a `blocked` box such as the next meeting's note, is dropped. Every label shows at the design
 * width; only a phone's narrow plot drops any.
 */
export function keepStepLabels(centres: readonly Point[], blocked: readonly Box[] = []): boolean[] {
  const start = { kept: [] as boolean[], last: null as Point | null }
  return centres.reduce((acc, [x, y]) => {
    const box = { left: x - LABEL_W / 2, right: x + LABEL_W / 2, top: y - LABEL_H, bottom: y }
    const touches = acc.last !== null && Math.abs(x - acc.last[0]) < LABEL_W && Math.abs(y - acc.last[1]) < LABEL_H
    const drop = touches || blocked.some((b) => crosses(box, b))
    return drop ? { kept: [...acc.kept, false], last: acc.last } : { kept: [...acc.kept, true], last: [x, y] as Point }
  }, start).kept
}

// The note's text is "Next FOMC · 9 Dec" at 12px, about 6.4 a character, drawn 6 right of its line.
const MEETING_CHARS = 17
const CHAR_W = 6.4

/** Where the next meeting's note sits, so step labels keep clear of it. Null when there is no note in view. */
function meetingBox(f: Frame, asof: string, day: string | null): Box | null {
  if (!day) return null
  const years = daysBetween(asof, day) / 365
  if (years <= 0 || years > MAX_YEARS) return null
  const x = f.x(years) + 6
  return { left: x, right: x + MEETING_CHARS * CHAR_W, top: f.plot.top, bottom: f.plot.top + 16 }
}

function frame(props: Props, PLOT: Plot): Frame {
  const rates = [...props.path, ...(props.yearAgo ?? [])].map((s) => s.rate)
  const domain = niceDomain([...rates, props.fed.upper, props.fed.lower], STEP)
  return { x: sqrtYears(MAX_YEARS, [PLOT.left, PLOT.right]), y: linear(domain, [PLOT.bottom, PLOT.top]), ticks: steps(domain, STEP), plot: PLOT }
}

/** Each slice as a flat step from its start to its end. */
const stepLine = (path: readonly ExpectSlice[], f: Frame): Point[] => path.flatMap((s) => [[f.x(s.from), f.y(s.rate)], [f.x(s.to), f.y(s.rate)]] as Point[])

function Meeting({ f, asof, day }: { f: Frame; asof: string; day: string }) {
  const years = daysBetween(asof, day) / 365
  if (years <= 0 || years > MAX_YEARS) return null
  const x = f.x(years)
  return (
    <g className="curve-mark">
      <line className="curve-mark-line" x1={x} x2={x} y1={f.plot.top} y2={f.plot.bottom} />
      <text className="curve-mark-text" x={x + 6} y={f.plot.top + 12}>
        Next FOMC · {fmtDayMonth(day)}
      </text>
    </g>
  )
}

function FedRange({ f, fed }: { f: Frame; fed: Props["fed"] }) {
  const top = f.y(fed.upper)
  const PLOT = f.plot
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
  const labelY = below > f.plot.bottom - 4 ? f.y(low.rate) - 8 : below
  const word = agoWord(path)
  return (
    <g className="curve-expect-ago">
      <LinePath points={stepLine(path, f)} color="var(--curve-then)" dashed />
      {word ? (
        <text className="curve-chart-label" x={(f.x(low.from) + f.x(low.to)) / 2} y={labelY} textAnchor="middle">
          1 year ago: {word}
        </text>
      ) : null}
    </g>
  )
}

/** The six slices priced now as a step path against the Fed's range today, with the year-ago path dashed. */
export function ExpectChart(props: Props) {
  const [ref, { W, H, PLOT }] = useFitFrame(DESIGN)
  const f = frame(props, PLOT)
  const now = stepLine(props.path, f)
  const midY = f.y(props.fed.mid)
  const stepLabels = props.path.slice(1).map((s) => ({ s, at: [(f.x(s.from) + f.x(s.to)) / 2, f.y(s.rate) - 10] as Point }))
  const meeting = meetingBox(f, props.asof, props.nextMeeting)
  const shown = keepStepLabels(stepLabels.map((p) => p.at), meeting ? [meeting] : [])
  return (
    <svg ref={ref} viewBox={`0 0 ${W} ${H}`} className="curve-chart-svg curve-expect-chart" role="img" aria-label="Short rates priced over the next three years against the Fed today">
      <RightAxis ticks={f.ticks.map((t) => ({ pos: f.y(t), label: `${t.toFixed(2)}%` }))} left={PLOT.left} right={PLOT.right} labelX={PLOT.right + 10} />
      <FedRange f={f} fed={props.fed} />
      {props.yearAgo ? <YearAgo f={f} path={props.yearAgo} /> : null}
      <Band upper={now} lower={now.map(([x]) => [x, midY] as Point)} color="var(--curve-front)" opacity={0.12} />
      <LinePath points={now} color="var(--curve-front)" />
      {stepLabels.map(({ s, at }, i) =>
        shown[i] ? (
          <text key={s.key} className="curve-step-label" x={at[0]} y={at[1]} textAnchor="middle">
            {s.rate.toFixed(2)}%
          </text>
        ) : null,
      )}
      {props.nextMeeting ? <Meeting f={f} asof={props.asof} day={props.nextMeeting} /> : null}
      <BottomLabels ticks={X_TICKS.map(([t, label]) => ({ pos: f.x(t), label }))} y={H - 14} edges={{ left: PLOT.left, right: PLOT.right }} />
    </svg>
  )
}

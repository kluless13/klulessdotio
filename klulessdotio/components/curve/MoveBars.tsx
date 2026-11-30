import { Bars, type Bar } from "./charts/Bars"
import { linear, niceDomain } from "./charts/scale"
import { useFitFrame, type Design } from "./charts/fitFrame"
import { BottomLabels, RightAxis, steps } from "./front/parts"
import { segmentOf, SEGMENT_VAR, signed, TENOR_ORDER } from "@/lib/curve/moveView"
import { TENOR_YEARS, type Segment } from "@/lib/curve/math"
import type { Tenor } from "@/lib/curve/types"

type Props = { changes: Record<Tenor, number> }

// Its axis labels are three characters ("+75"), so a narrow frame gives the bars more of the design's 70 wide margin.
const DESIGN: Design = { w: 640, h: 280, plot: { left: 4, right: 570, top: 24, bottom: 244 }, narrowRight: 40 }
const STEP = 25
const SEGMENTS: readonly Segment[] = ["front", "belly", "long"]

/** Change in bp at every tenor, rising from a zero line: up for a rise, down for a fall. Colour follows the segment. */
export function MoveBars({ changes }: Props) {
  const [ref, { W, H, PLOT }] = useFitFrame(DESIGN)
  const tenors = TENOR_ORDER.filter((t) => Number.isFinite(changes[t]))
  if (tenors.length === 0) return null
  const domain = niceDomain([0, ...tenors.map((t) => changes[t])], STEP)
  const y = linear(domain, [PLOT.bottom, PLOT.top])
  const slot = (PLOT.right - PLOT.left) / TENOR_ORDER.length
  const x = (t: Tenor) => PLOT.left + TENOR_ORDER.indexOf(t) * slot
  const bar = (t: Tenor): Bar => {
    const v = changes[t]
    return v >= 0 ? { key: t, x: x(t), y: y(v), height: y(0) - y(v) } : { key: t, x: x(t), y: y(0), height: y(v) - y(0), down: true }
  }
  return (
    <svg ref={ref} viewBox={`0 0 ${W} ${H}`} className="curve-chart-svg curve-move-chart" role="img" aria-label="Change in each yield, in basis points">
      <RightAxis ticks={steps(domain, STEP).map((t) => ({ pos: y(t), label: signed(t) }))} left={PLOT.left} right={PLOT.right} labelX={PLOT.right + 10} zero={y(0)} />
      {SEGMENTS.map((seg) => (
        <Bars key={seg} bars={tenors.filter((t) => segmentOf(TENOR_YEARS[t]) === seg).map(bar)} slot={slot} color={SEGMENT_VAR[seg]} gap={8} />
      ))}
      <g className="curve-axis" aria-hidden="true">
        {tenors.map((t) => (
          <text key={t} className="curve-axis-text curve-num" x={x(t) + slot / 2} y={changes[t] >= 0 ? y(changes[t]) - 6 : y(changes[t]) + 14} textAnchor="middle">
            {signed(changes[t])}
          </text>
        ))}
      </g>
      <BottomLabels ticks={TENOR_ORDER.map((t) => ({ pos: x(t) + slot / 2, label: t }))} y={H - 6} />
    </svg>
  )
}

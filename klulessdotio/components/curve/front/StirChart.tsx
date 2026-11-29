import { signedInt } from "@/lib/curve/front/expect"
import type { StirBar } from "@/lib/curve/front/stir"
import { Bars, type Bar } from "../charts/Bars"
import { linear, niceDomain } from "../charts/scale"
import { useFitFrame, type Design, type Plot } from "../charts/fitFrame"
import { BottomLabels, RightAxis, steps } from "./parts"

const DESIGN: Design = { w: 700, h: 260, plot: { left: 8, right: 648, top: 16, bottom: 230 } }
const STEP = 100
const MAX_YEAR_LABELS = 6
const UNKNOWN_H = 2

type Frame = { slot: number; y: (bp: number) => number; zero: number; left: number }

function toBar(b: StirBar, i: number, f: Frame): Bar {
  const x = f.left + i * f.slot
  if (b.kind === "unknown") return { key: b.month, x, y: f.zero - UNKNOWN_H / 2, height: UNKNOWN_H }
  const height = Math.max(1, Math.abs(f.y(b.value) - f.zero))
  return b.kind === "up" ? { key: b.month, x, y: f.zero - height, height } : { key: b.month, x, y: f.zero, height, down: true }
}

function yearTicks(bars: readonly StirBar[], slot: number, left: number) {
  const januaries = bars
    .map((b, i) => ({
      year: Number(b.month.slice(0, 4)),
      i,
      jan: b.month.endsWith("-01"),
    }))
    .filter((b) => b.jan)
  const step = Math.max(1, Math.ceil(januaries.length / MAX_YEAR_LABELS))
  const first = januaries[0]?.year ?? 0
  return januaries.filter((j) => (j.year - first) % step === 0).map((j) => ({ pos: left + j.i * slot, label: String(j.year) }))
}

/** One bar per month: the Fed's surprise, delivered minus priced. Months a year has not judged sit as grey stubs. */
export function StirChart({ bars }: { bars: readonly StirBar[] }) {
  const [ref, { W, H, PLOT }] = useFitFrame(DESIGN)
  const domain = niceDomain([0, ...bars.map((b) => b.value)], STEP)
  const y = linear(domain, [PLOT.bottom, PLOT.top])
  const f: Frame = {
    slot: (PLOT.right - PLOT.left) / Math.max(1, bars.length),
    y,
    zero: y(0),
    left: PLOT.left,
  }
  const placed = bars.map((b, i) => ({ kind: b.kind, bar: toBar(b, i, f) }))
  const of = (kind: StirBar["kind"]) => placed.filter((p) => p.kind === kind).map((p) => p.bar)
  const unknown = of("unknown")
  return (
    <div className="curve-stir-plot">
      <svg ref={ref} viewBox={`0 0 ${W} ${H}`} className="curve-chart-svg curve-stir-chart" role="img" aria-label="Fed surprise by month, delivered minus priced, in bp">
        <RightAxis
          ticks={steps(domain, STEP).map((t) => ({
            pos: y(t),
            label: signedInt(t),
          }))}
          left={PLOT.left}
          right={PLOT.right}
          labelX={PLOT.right + 10}
          zero={f.zero}
        />
        <g className="curve-stir-bars">
          <Bars bars={of("up")} slot={f.slot} color="var(--curve-front)" gap={1} radius={1} />
        </g>
        <g className="curve-stir-bars">
          <Bars bars={of("down")} slot={f.slot} color="color-mix(in srgb, var(--curve-front) 45%, transparent)" gap={1} radius={1} />
        </g>
        <g className="curve-stir-bars">
          <Bars bars={unknown} slot={f.slot} color="var(--curve-then)" gap={1} radius={0} />
        </g>
        <BottomLabels ticks={yearTicks(bars, f.slot, PLOT.left)} y={H - 8} />
      </svg>
      {unknown.length > 0 ? (
        <p
          className="curve-stir-unknown"
          style={{
            top: `${((f.zero + 10) / H) * 100}%`,
            right: `${((W - PLOT.right) / W) * 100}%`,
          }}
        >
          last 12 months not known yet
        </p>
      ) : null}
    </div>
  )
}

import { TENOR_YEARS } from "@/lib/curve/math"
import type { Curve, Tenor } from "@/lib/curve/types"
import type { Tick } from "./charts/Axis"
import { linear, niceDomain, sqrtYears, type Point } from "./charts/scale"

/** The blocks chart's drawing box, in viewBox units, matched to the Paper board. */
export const W = 860
export const H = 400
export const PLOT = { left: 8, right: 796, top: 36, bottom: 360 } as const
export const Y_LABEL_X = 806

const MAX_YEARS = 30
const X_TICKS: readonly Tenor[] = ["1M", "1Y", "2Y", "3Y", "5Y", "7Y", "10Y", "20Y", "30Y"]
const TENORS = Object.keys(TENOR_YEARS) as Tenor[]

export type ChartFrame = {
  x: (years: number) => number
  y: (rate: number) => number
  ticks: number[]
  xTicks: Tick[]
  nowPoints: Point[]
  thenPoints: Point[]
}

// About five gridlines whatever the spread of rates.
function stepFor(span: number): number {
  if (span > 3) return 1
  if (span > 1.2) return 0.4
  return 0.2
}

/** Scales that fit today's curve, the compare curve and every block rate, so nothing falls off the axis. */
export function chartFrame(curve: Curve, curveThen: Curve, rates: readonly number[]): ChartFrame {
  const values = [...Object.values(curve), ...Object.values(curveThen), ...rates].filter(Number.isFinite)
  const span = values.length > 0 ? Math.max(...values) - Math.min(...values) : 0
  const step = stepFor(span)
  const [lo, hi] = niceDomain(values, step)
  const x = sqrtYears(MAX_YEARS, [PLOT.left, PLOT.right])
  const y = linear([lo, hi], [PLOT.bottom, PLOT.top])
  const count = Math.round((hi - lo) / step)
  const ticks = Array.from({ length: count + 1 }, (_, i) => Number((lo + i * step).toFixed(2)))
  const points = (c: Curve): Point[] => TENORS.filter((t) => Number.isFinite(c[t])).map((t) => [x(TENOR_YEARS[t]), y(c[t])])
  return {
    x,
    y,
    ticks,
    xTicks: X_TICKS.map((t) => ({ pos: x(TENOR_YEARS[t]), label: t })),
    nowPoints: points(curve),
    thenPoints: points(curveThen),
  }
}

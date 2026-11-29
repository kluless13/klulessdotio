import { roundAway, settle } from "./num"
import type { Series, SeriesId, Tenor } from "@/lib/curve/types"

export type { Tenor }
export type Label = string
export type Segment = "front" | "belly" | "long"
export type Block = { name: string; from: number; to: number; rate: number; segment: Segment }
export type LabelChange = { day: string; from: string; to: string; value: number; pct: number }

export const TENOR_YEARS: Record<Tenor, number> = {
  "1M": 1 / 12, "3M": 0.25, "6M": 0.5, "1Y": 1, "2Y": 2, "3Y": 3,
  "5Y": 5, "7Y": 7, "10Y": 10, "20Y": 20, "30Y": 30,
}

export const TENOR_SERIES: Record<Tenor, SeriesId> = {
  "1M": "DGS1MO", "3M": "DGS3MO", "6M": "DGS6MO", "1Y": "DGS1", "2Y": "DGS2", "3Y": "DGS3",
  "5Y": "DGS5", "7Y": "DGS7", "10Y": "DGS10", "20Y": "DGS20", "30Y": "DGS30",
}

const TENORS = Object.keys(TENOR_YEARS) as Tenor[]
const EPS = 1e-9

// Latest value on or before the day; the map is ascending so scan from the end.
export function asOf(series: Series, day: string): number | null {
  let found: number | null = null
  for (const [d, v] of series) {
    if (d > day) break
    found = v
  }
  return found
}

// Forward rate between maturities a and b (years), percent in and out, annual compounding.
export function forward(sa: number, a: number, sb: number, b: number): number {
  if (a === 0) return sb
  return (((1 + sb / 100) ** b / (1 + sa / 100) ** a) ** (1 / (b - a)) - 1) * 100
}

// Spot as a decimal, linear between quoted maturities and flat beyond the ends.
export function spotLinear(curve: Record<Tenor, number>, years: number): number {
  for (let i = 0; i < TENORS.length - 1; i++) {
    const a = TENOR_YEARS[TENORS[i]]
    const b = TENOR_YEARS[TENORS[i + 1]]
    if (years >= a && years <= b) {
      const ya = curve[TENORS[i]]
      const yb = curve[TENORS[i + 1]]
      return (ya + ((yb - ya) * (years - a)) / (b - a)) / 100
    }
  }
  return (years > 30 ? curve["30Y"] : curve["1M"]) / 100
}

// Monotone cubic (PCHIP) so yearly forwards do not saw-tooth between quoted maturities.
export function pchipSpot(curve: Record<Tenor, number>): (years: number) => number {
  const x = TENORS.map((t) => TENOR_YEARS[t])
  const y = TENORS.map((t) => curve[t])
  const n = x.length
  const h = x.slice(0, -1).map((v, i) => x[i + 1] - v)
  const d = h.map((hi, i) => (y[i + 1] - y[i]) / hi)
  const m = [d[0], ...new Array<number>(n - 2).fill(0), d[n - 2]]
  for (let i = 1; i < n - 1; i++) {
    if (d[i - 1] * d[i] > 0) {
      const w1 = 2 * h[i] + h[i - 1]
      const w2 = h[i] + 2 * h[i - 1]
      m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i])
    }
  }
  return (t) => {
    if (t <= x[0]) return y[0] / 100
    for (let i = 0; i < n - 1; i++) {
      if (t >= x[i] && t <= x[i + 1]) {
        const s = (t - x[i]) / h[i]
        const v =
          (2 * s ** 3 - 3 * s ** 2 + 1) * y[i] + (s ** 3 - 2 * s ** 2 + s) * h[i] * m[i] +
          (-2 * s ** 3 + 3 * s ** 2) * y[i + 1] + (s ** 3 - s ** 2) * h[i] * m[i + 1]
        return v / 100
      }
    }
    return y[n - 1] / 100
  }
}

function part(x: number): string {
  return x < 1 ? `${Math.round(x * 12)}M` : `${Number(x.toFixed(4))}Y`
}

export function blockName(a: number, b: number): string {
  return a === 0 ? part(b) : `${part(a)}${part(b - a)}`
}

export function segmentOf(end: number): Segment {
  return end <= 2 + EPS ? "front" : end <= 10 + EPS ? "belly" : "long"
}

export function blocks(curve: Record<Tenor, number>, cuts: number[], smooth = false): Block[] {
  const spot = smooth ? pchipSpot(curve) : (t: number) => spotLinear(curve, t)
  const edges = [0, ...cuts]
  return edges.slice(1).map((to, i) => {
    const from = edges[i]
    const sa = spot(from) * 100
    const sb = spot(to) * 100
    return { name: blockName(from, to), from, to, rate: forward(sa, from, sb, to), segment: segmentOf(to) }
  })
}

// Share of values at or below x, 0 to 100.
export function percentileRank(values: number[], x: number): number {
  if (values.length === 0) return 0
  return (100 * values.filter((v) => v <= x).length) / values.length
}

// Enter a label at the 85th/15th percentile, leave it only past the 75th/25th.
export const RULE_ENTER_HIGH = 85
export const RULE_LEAVE_HIGH = 75
export const RULE_ENTER_LOW = 15
export const RULE_LEAVE_LOW = 25

export function hysteresis(prev: Label, pct: number, hi: string, lo: string): Label {
  if (prev === hi) return pct >= RULE_LEAVE_HIGH ? hi : pct > RULE_ENTER_LOW ? "Usual" : lo
  if (prev === lo) return pct <= RULE_LEAVE_LOW ? lo : pct < RULE_ENTER_HIGH ? "Usual" : hi
  return pct >= RULE_ENTER_HIGH ? hi : pct <= RULE_ENTER_LOW ? lo : "Usual"
}

// Walk the history carrying the label; percentile is within the supplied window.
export function labelHistory(
  points: [string, number][],
  hi: string,
  lo: string,
): { label: string; changes: LabelChange[] } {
  const values = points.map(([, v]) => v)
  const changes: LabelChange[] = []
  let label: Label = "Usual"
  for (const [day, value] of points) {
    const pct = percentileRank(values, value)
    const next = hysteresis(label, pct, hi, lo)
    if (next !== label) changes.push({ day, from: label, to: next, value, pct })
    label = next
  }
  return { label, changes }
}

/** One Fed move. */
export const STEP_BP = 25
/** Half a move: at or beyond this, the curve prices a hike or a cut; it is where the moves label leaves "No change". */
export const PRICED_BP = STEP_BP / 2

export type PricedSide = "hike" | "cut" | "hold"

/** Which way a gap to the Fed points, on the settled value: ≥ +12.5bp hike, ≤ −12.5bp cut, else hold. Agrees with movesLabel. */
export function pricedSide(bp: number): PricedSide {
  const s = settle(bp)
  return s >= PRICED_BP ? "hike" : s <= -PRICED_BP ? "cut" : "hold"
}

/** Net 25bp moves in a gap to the Fed, rounded half away from zero: 37.5 → 2, −37.5 → −2. */
export const moveCount = (bp: number): number => roundAway(bp / STEP_BP)

export function movesLabel(bp: number): string {
  const n = moveCount(bp)
  if (n === 0) return "No change"
  const k = Math.abs(n)
  return `~${k} ${n > 0 ? "hike" : "cut"}${k === 1 ? "" : "s"}`
}

export function moveClass(d2y: number, d30y: number): string {
  if (d2y < 0 && d30y > 0) return "Steepening twist"
  if (d2y > 0 && d30y < 0) return "Flattening twist"
  if (Math.abs(d30y - d2y) < 5) return d2y > 0 ? "Parallel rise" : "Parallel fall"
  if (d2y >= 0 && d30y >= 0) return d30y - d2y > 0 ? "Bear steepener" : "Bear flattener"
  return d2y < d30y ? "Bull steepener" : "Bull flattener"
}

const mean = (a: number[]) => a.reduce((s, v) => s + v, 0) / a.length
const cov = (a: number[], b: number[]) => {
  const ma = mean(a)
  const mb = mean(b)
  return a.reduce((s, v, i) => s + (v - ma) * (b[i] - mb), 0) / a.length
}

// OLS of y on x1 and x2 with intercept; share_i = b_i * cov(x_i, y) normalised over both.
export function ols2(x1: number[], x2: number[], y: number[]) {
  const v1 = cov(x1, x1)
  const v2 = cov(x2, x2)
  const c12 = cov(x1, x2)
  const c1y = cov(x1, y)
  const c2y = cov(x2, y)
  const det = v1 * v2 - c12 * c12
  const b1 = (c1y * v2 - c2y * c12) / det
  const b2 = (c2y * v1 - c1y * c12) / det
  const p1 = b1 * c1y
  const p2 = b2 * c2y
  return { b1, b2, share1: p1 / (p1 + p2), share2: p2 / (p1 + p2) }
}

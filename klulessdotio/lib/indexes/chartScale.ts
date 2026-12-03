import { niceDomain } from "@/components/curve/charts/scale"
import { monthsBetween } from "./months"
import type { Point } from "./types"

/** Unbroken stretches of a series: a step longer than `step` months starts a new one, so a line never bridges missing data. */
export function runs(points: readonly Point[], step: number): Point[][] {
  const starts = points.flatMap((p, i) => (i === 0 || monthsBetween(points[i - 1].month, p.month) > step ? [i] : []))
  return starts.map((start, k) => points.slice(start, starts[k + 1]))
}

/** A round step that gives about four gridlines over `span`. */
export function niceStep(span: number): number {
  if (!Number.isFinite(span) || span <= 0) return 1
  const raw = span / 4
  const mag = 10 ** Math.floor(Math.log10(raw))
  const n = raw / mag
  const unit = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10
  return unit * mag
}

/**
 * A y domain and its ticks. A positive series starts at zero when its low is at most half its high, so big falls show at
 * their true size. A series that stays in a narrow band far from zero, like lipstick's 3 to 4% share, starts near its low
 * instead, or its moves would be a flat line. The labelled ticks show the scale either way.
 */
export function yScale(values: readonly number[]): { domain: [number, number]; ticks: number[] } {
  const finite = values.filter(Number.isFinite)
  const min = finite.length ? Math.min(...finite) : 0
  const max = finite.length ? Math.max(...finite) : 1
  const low = min >= 0 && min <= max * 0.5 ? 0 : min
  const step = niceStep(max - low)
  const domain = niceDomain([low, max], step)
  const ticks: number[] = []
  for (let v = domain[0]; v <= domain[1] + step / 1e6; v += step) ticks.push(Number(v.toFixed(10)))
  return { domain, ticks }
}

/** Short tick labels: 4bn, 70m, 14k, 120, 0.5. */
export function tickLabel(v: number): string {
  const abs = Math.abs(v)
  const trim = (n: number) => String(Number(n.toFixed(2)))
  const sign = v < 0 ? "−" : ""
  if (abs >= 1e9) return `${sign}${trim(abs / 1e9)}bn`
  if (abs >= 1e6) return `${sign}${trim(abs / 1e6)}m`
  if (abs >= 1e4) return `${sign}${trim(abs / 1e3)}k`
  return `${sign}${trim(abs)}`
}

/** Whether two series can share one axis: each must fill at least 40% of the combined span. */
export function shareAxis(a: readonly number[], b: readonly number[]): boolean {
  if (a.length === 0 || b.length === 0) return true
  const all = [...a, ...b]
  const span = Math.max(...all) - Math.min(...all)
  if (span === 0) return true
  const own = (xs: readonly number[]) => (Math.max(...xs) - Math.min(...xs)) / span
  const overlap = Math.min(Math.max(...a), Math.max(...b)) - Math.max(Math.min(...a), Math.min(...b))
  return own(a) >= 0.4 && own(b) >= 0.4 && overlap > 0
}

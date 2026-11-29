import type { Fe } from "../query"
import type { FedMove, Point } from "../types"

export type DayRange = { from: string; to: string }

/** Above this many daily points the chart draws one point a week. */
export const MAX_DRAWN_POINTS = 800

const DAY_MS = 86400000
const pad = (n: number) => String(n).padStart(2, "0")

function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate()
}

/** The same day `n` months away, clamped to the end of a shorter month. */
export function shiftMonths(day: string, n: number): string {
  const total = Number(day.slice(0, 4)) * 12 + Number(day.slice(5, 7)) - 1 + n
  const year = Math.floor(total / 12)
  const month = (total % 12) + 1
  const date = Math.min(Number(day.slice(8, 10)), daysInMonth(year, month))
  return `${year}-${pad(month)}-${pad(date)}`
}

const NAMED: Record<Exclude<Fe, { from: string; to: string }>, (asof: string) => string> = {
  "3m": (asof) => shiftMonths(asof, -3),
  ytd: (asof) => `${asof.slice(0, 4)}-01-01`,
  "2y": (asof) => shiftMonths(asof, -24),
  "10y": (asof) => shiftMonths(asof, -120),
}

/** The days a range covers. Named ranges end on the as-of day; a custom range never runs past it. */
export function feWindow(fe: Fe, asof: string): DayRange {
  if (typeof fe === "object") return { from: fe.from, to: fe.to > asof ? asof : fe.to }
  return { from: NAMED[fe](asof), to: asof }
}

export function sliceWindow(points: readonly Point[], w: DayRange): Point[] {
  return points.filter(([day]) => day >= w.from && day <= w.to)
}

/** The earliest of the lowest points. */
export function lowPoint(points: readonly Point[]): Point | null {
  return points.reduce<Point | null>((low, p) => (low === null || p[1] < low[1] ? p : low), null)
}

export function movesIn(moves: readonly FedMove[], w: DayRange): FedMove[] {
  return moves.filter((m) => m.day >= w.from && m.day <= w.to)
}

const weekOf = (day: string) => Math.floor(Date.parse(`${day}T00:00:00Z`) / DAY_MS / 7)

/**
 * For drawing only: the last point of each week, plus the first point, the last point and any `keep` day,
 * so the window's low and the annotated days stay exact. Short series come back unchanged.
 */
export function downsampleWeekly(points: readonly Point[], keep: ReadonlySet<string>, max = MAX_DRAWN_POINTS): readonly Point[] {
  if (points.length <= max) return points
  const last = points.length - 1
  return points.filter(([day], i) => i === 0 || i === last || keep.has(day) || weekOf(day) !== weekOf(points[i + 1][0]))
}

/** For a step series such as the Fed range: the ends plus each change and the day before it. Exact, and tiny. */
export function stepPoints(points: readonly Point[]): Point[] {
  const last = points.length - 1
  return points.filter(([, v], i) => i === 0 || i === last || v !== points[i - 1][1] || v !== points[i + 1][1])
}

/** Days since 1970 for an ISO day, for a time axis. */
export const dayNumber = (day: string): number => Date.parse(`${day}T00:00:00Z`) / DAY_MS

const DAYS_PER_MONTH = 30.44

/** Whole months between two days, rounded: 18 Sep 2024 to 25 Nov 2026 is 26. */
export function monthsBetween(from: string, to: string): number {
  return Math.round((dayNumber(to) - dayNumber(from)) / DAYS_PER_MONTH)
}

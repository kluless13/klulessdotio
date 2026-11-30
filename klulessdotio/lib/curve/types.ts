// The 20 FRED series the curve page reads (Treasury CMT, Fed policy rates, real/breakeven, term premium).
export const SERIES = [
  "DGS1MO", "DGS3MO", "DGS6MO", "DGS1", "DGS2", "DGS3", "DGS5", "DGS7", "DGS10", "DGS20", "DGS30",
  "DFEDTARU", "DFEDTARL", "EFFR", "IORB", "SOFR", "DFII10", "T10YIE", "T5YIFR", "THREEFYTP10",
] as const

export type SeriesId = (typeof SERIES)[number]

// ISO date to value, inserted in ascending date order.
export type Series = ReadonlyMap<string, number>

export type Tenor = "1M" | "3M" | "6M" | "1Y" | "2Y" | "3Y" | "5Y" | "7Y" | "10Y" | "20Y" | "30Y"
export type Curve = Record<Tenor, number>

// Compare window: a named lookback or a picked date.
export type Vs = "1w" | "1m" | "3m" | "ytd" | "1y" | "5y" | { date: string }

// [ISO date, value], ascending.
export type Point = [string, number]

export type SignalChange = { day: string; from: string; to: string; value: number; pct: number }

// value in bp (percent for the term premium); pct is the 10-year percentile, 0 to 100.
export type Signal = { value: number; pct: number; label: string; since: string | null; changes: SignalChange[] }

export type FedMove = { day: string; bp: number }
export type Episode = { day: string; label: string }

export type SliceKey = "next" | "m1to3" | "m3to6" | "m6to12" | "y2" | "y3"
export type ExpectSlice = { key: SliceKey; from: number; to: number; rate: number; vsFed: number }
export type ExpectPath = { day: string; fedMid: number; path: ExpectSlice[] }
export type Expectations = {
  headline: string
  fedMid: number
  path: ExpectSlice[]
  then: ExpectPath | null
  yearAgo: ExpectPath | null
}

export type FedPath = {
  oneY: number
  oneYOneY: number
  oneYVsFed: number
  oneYOneYVsFed: number
  meetings1y: number
  meetings2y: number
}

export type BillTenor = "1M" | "3M" | "6M" | "1Y"
export type Bills = {
  sofr: number
  /** The first day the 1M bill minus SOFR is ranked from: the window start, or SOFR's first print if later. Null with no history. */
  from: string | null
  effr: number | null
  iorb: number | null
  ladder: { tenor: BillTenor; spread: number; pct: number }[]
}

export type LongEnd = {
  tenY: number
  split: { real: number; breakeven: number } | null
  inflation5y5y: number | null
  termPremium: { value: number; day: string } | null
}

// A past spell of the fly being cheap or rich: the day the label turned on, and the fly about 3 months on (null if that is past as-of).
export type BellyExample = {
  kind: "cheap" | "rich"
  day: string
  fly: number
  pct: number
  after: { day: string; fly: number } | null
}

export type Belly = {
  y2: number
  y5: number
  y10: number
  fly: number
  band: [number, number]
  pull: { front: number; long: number } | null
  examples: BellyExample[]
}

export type SpreadName = "2s10s" | "2s30s" | "3m30s" | "5s30s"
export type Move = {
  changes: Record<Tenor, number>
  class: string
  spreads: Record<SpreadName, { now: number; change: number }>
}

export type Steepener = { fedMid: number | null; threeM: number; thirtyY: number; warning: boolean; class: string }

export type StirRow = { month: string; priced: number; delivered: number | null; surprise: number | null }

// Plain JSON only: it crosses the server to client boundary.
export type CurveSnapshot = {
  asof: string
  latest: string
  // Every day with DGS2, DGS5, DGS10 and DGS30 quoted, ascending; the date picker greys the rest.
  days: string[]
  compare: string
  vs: Vs
  curve: Curve
  curveThen: Curve
  filled: Tenor[]
  fed: { upper: number; lower: number; mid: number } | null
  signals: { front: Signal | null; belly: Signal; long: Signal | null; bills: Signal | null }
  expectations: Expectations | null
  fedPath: FedPath | null
  bills: Bills | null
  longEnd: LongEnd
  belly: Belly
  move: Move
  steepener: Steepener
  // Fixed Sep 2024 to Jan 2025 teaching row shown beside the live window.
  steepenerRef: Steepener | null
  stir: StirRow[] | null
  moves: FedMove[]
  episodes: Episode[]
  nextMeeting: string | null
  history: {
    twoY: Point[]
    fedUpper: Point[]
    fedLower: Point[]
    fly: Point[]
    tp: Point[]
    billSpread: Point[]
    /** Each bill tenor minus SOFR over the same six months, for the ladder's chart. */
    billSpreads: Record<BillTenor, Point[]>
    curves: { day: string; curve: Curve }[]
  }
}

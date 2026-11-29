// The 20 FRED series the curve page reads (Treasury CMT, Fed policy rates, real/breakeven, term premium).
export const SERIES = [
  "DGS1MO", "DGS3MO", "DGS6MO", "DGS1", "DGS2", "DGS3", "DGS5", "DGS7", "DGS10", "DGS20", "DGS30",
  "DFEDTARU", "DFEDTARL", "EFFR", "IORB", "SOFR", "DFII10", "T10YIE", "T5YIFR", "THREEFYTP10",
] as const

export type SeriesId = (typeof SERIES)[number]

// ISO date to value, inserted in ascending date order.
export type Series = ReadonlyMap<string, number>

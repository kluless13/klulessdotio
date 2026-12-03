/** One reading. `month` is YYYY-MM; a quarter is filed under its last month, so 2019Q3 is 2019-09. */
export type Point = { readonly month: string; readonly value: number }

/** Readings sorted by month, oldest first, one per month. */
export type Series = readonly Point[]

/** The cache every folk index fetch shares: one day, dropped early by the weekday refresh. */
export const CACHED: RequestInit = { next: { revalidate: 86400, tags: ["indexes"] } }

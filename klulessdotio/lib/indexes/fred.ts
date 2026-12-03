import { parseFredCsv } from "@/lib/curve/fred"
import { fetchText } from "./fetch"
import { CACHED, type Series } from "./types"

const FRED_URL = "https://fred.stlouisfed.org/graph/fredgraph.csv"
const FROM = "1970-01-01"
const ID = /^[A-Z0-9]+$/
const DATE = /^\d{4}-\d{2}-\d{2}$/

export const fredUrl = (id: string, from: string = FROM) => `${FRED_URL}?id=${id}&cosd=${from}`

const toSeries = (csv: string): Series =>
  [...parseFredCsv(csv)].map(([date, value]) => ({ month: date.slice(0, 7), value })).sort((a, b) => a.month.localeCompare(b.month))

/** A FRED series from 1970, or from `from` (YYYY-MM-DD), cached a day under the "indexes" tag. */
export async function fetchFred(id: string, fetcher: typeof fetch = fetch, from: string = FROM): Promise<Series> {
  if (!ID.test(id)) throw new Error(`Not a FRED series id: ${id}`)
  if (!DATE.test(from)) throw new Error(`Not a date: ${from}`)
  return toSeries(await fetchText(fredUrl(id, from), CACHED, fetcher))
}

/** True when FRED is serving recession dates right now, read past the data cache. The weekday refresh checks this first. */
export async function fredAvailable(fetcher: typeof fetch = fetch): Promise<boolean> {
  try {
    return toSeries(await fetchText(fredUrl("USREC"), { cache: "no-store" }, fetcher)).length > 0
  } catch {
    return false
  }
}

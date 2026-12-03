import { parseFredCsv } from "@/lib/curve/fred"
import { fetchText } from "./fetch"
import { CACHED, type Series } from "./types"

const FRED_URL = "https://fred.stlouisfed.org/graph/fredgraph.csv"
export const FRED_FROM = "1970-01-01"
const ID = /^[A-Z0-9]+$/
const DATE = /^\d{4}-\d{2}-\d{2}$/

export const fredUrl = (id: string, from: string = FRED_FROM) => `${FRED_URL}?id=${id}&cosd=${from}`

const toSeries = (csv: string): Series =>
  [...parseFredCsv(csv)].map(([date, value]) => ({ month: date.slice(0, 7), value })).sort((a, b) => a.month.localeCompare(b.month))

// Requests still in flight, per fetcher and url. A page loads USREC once per lead index; on a cold cache
// those would each go to FRED. Entries leave as soon as they settle, so nothing is held past the request.
const inFlight = new WeakMap<typeof fetch, Map<string, Promise<Series>>>()

function shared(url: string, fetcher: typeof fetch): Promise<Series> {
  const pending = inFlight.get(fetcher) ?? new Map<string, Promise<Series>>()
  inFlight.set(fetcher, pending)
  const existing = pending.get(url)
  if (existing) return existing
  const request = fetchText(url, CACHED, fetcher)
    .then(toSeries)
    .finally(() => pending.delete(url))
  pending.set(url, request)
  return request
}

/** A FRED series from 1970, or from `from` (YYYY-MM-DD), cached a day under the "indexes" tag. Callers asking at the same moment share one request. */
export async function fetchFred(id: string, fetcher: typeof fetch = fetch, from: string = FRED_FROM): Promise<Series> {
  if (!ID.test(id)) throw new Error(`Not a FRED series id: ${id}`)
  if (!DATE.test(from)) throw new Error(`Not a date: ${from}`)
  return shared(fredUrl(id, from), fetcher)
}

/** True when FRED is serving recession dates right now, read past the data cache. The weekday refresh checks this first. */
export async function fredAvailable(fetcher: typeof fetch = fetch): Promise<boolean> {
  try {
    return toSeries(await fetchText(fredUrl("USREC"), { cache: "no-store" }, fetcher)).length > 0
  } catch {
    return false
  }
}

import { withTimeout } from "@/lib/timeout"
import { SERIES, type Series, type SeriesId } from "./types"

export { SERIES }
export type { Series, SeriesId }

const FRED_URL = "https://fred.stlouisfed.org/graph/fredgraph.csv"
const FROM = "2014-01-01"
// Each try is bounded; a busy answer or a dropped connection is tried again after a short pause.
const ATTEMPT_MS = 8000
const RETRY_DELAYS_MS = [400, 1200] as const
const CACHED: RequestInit = { next: { revalidate: 86400, tags: ["curve"] } }
// A failed core series would leave the page with a wrong curve, so these must succeed.
export const CORE: readonly SeriesId[] = ["DGS2", "DGS5", "DGS10", "DGS30"]

export function parseFredCsv(csv: string): Series {
  const out = new Map<string, number>()
  for (const line of csv.split(/\r?\n/)) {
    const [date, raw] = line.split(",")
    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) continue
    const value = raw?.trim()
    if (!value || value === ".") continue
    const n = Number(value)
    if (Number.isFinite(n)) out.set(date, n)
  }
  return out
}

class FredStatus extends Error {
  constructor(id: SeriesId, readonly status: number) {
    super(`FRED ${id} returned ${status}`)
  }
}

// Only a busy or failing server is worth asking again. Any other status means the series isn't there, or, for a 403,
// that FRED has blocked this address for sending too many requests: asking again only keeps the block going.
const retryable = (error: unknown) => !(error instanceof FredStatus) || error.status === 429 || error.status >= 500
const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

// The signal aborts the request itself; the race also bounds reading the body, whatever the fetcher does with the signal.
async function fetchCsv(id: SeriesId, fetcher: typeof fetch, mode: RequestInit): Promise<string> {
  const read = async () => {
    const res = await fetcher(`${FRED_URL}?id=${id}&cosd=${FROM}`, { signal: AbortSignal.timeout(ATTEMPT_MS), ...mode })
    if (!res.ok) throw new FredStatus(id, res.status)
    return res.text()
  }
  return withTimeout(read(), ATTEMPT_MS)
}

async function fetchWithRetry(id: SeriesId, fetcher: typeof fetch, mode: RequestInit): Promise<string> {
  for (const delay of RETRY_DELAYS_MS) {
    try {
      return await fetchCsv(id, fetcher, mode)
    } catch (error) {
      if (!retryable(error)) throw error
      await pause(delay)
    }
  }
  return fetchCsv(id, fetcher, mode)
}

export async function fetchSeries(id: SeriesId, fetcher: typeof fetch = fetch): Promise<Series> {
  return parseFredCsv(await fetchWithRetry(id, fetcher, CACHED))
}

/** True when FRED is serving every core yield right now, read past the data cache. The weekday refresh checks this before dropping the cache. */
export async function coreAvailable(fetcher: typeof fetch = fetch): Promise<boolean> {
  const results = await Promise.allSettled(CORE.map((id) => fetchWithRetry(id, fetcher, { cache: "no-store" })))
  return results.every((r) => r.status === "fulfilled" && parseFredCsv(r.value).size > 0)
}

export async function fetchAll(fetcher: typeof fetch = fetch): Promise<Record<SeriesId, Series>> {
  const results = await Promise.allSettled(SERIES.map((id) => fetchSeries(id, fetcher)))
  const entries = SERIES.map((id, i) => {
    const r = results[i]
    if (r.status === "fulfilled") return [id, r.value] as const
    if (CORE.includes(id)) throw new Error(`Core series ${id} failed`, { cause: r.reason })
    // Non-core gaps hide their own cards instead of taking the page down.
    return [id, new Map<string, number>() as Series] as const
  })
  return Object.fromEntries(entries) as Record<SeriesId, Series>
}

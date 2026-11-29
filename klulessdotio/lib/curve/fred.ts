import { withTimeout } from "@/lib/timeout"
import { SERIES, type Series, type SeriesId } from "./types"

export { SERIES }
export type { Series, SeriesId }

const FRED_URL = "https://fred.stlouisfed.org/graph/fredgraph.csv"
const FROM = "2014-01-01"
const TIMEOUT_MS = 15000
// A failed core series would leave the page with a wrong curve, so these must succeed.
const CORE: readonly SeriesId[] = ["DGS2", "DGS5", "DGS10", "DGS30"]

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

// The signal aborts the request itself; the race also bounds reading the body, whatever the fetcher does with the signal.
async function fetchCsv(id: SeriesId, fetcher: typeof fetch): Promise<string> {
  const res = await fetcher(`${FRED_URL}?id=${id}&cosd=${FROM}`, { signal: AbortSignal.timeout(TIMEOUT_MS), next: { revalidate: 86400, tags: ["curve"] } })
  if (!res.ok) throw new Error(`FRED ${id} returned ${res.status}`)
  return res.text()
}

export async function fetchSeries(id: SeriesId, fetcher: typeof fetch = fetch): Promise<Series> {
  return parseFredCsv(await withTimeout(fetchCsv(id, fetcher), TIMEOUT_MS))
}

export async function fetchAll(fetcher: typeof fetch = fetch): Promise<Record<SeriesId, Series>> {
  const results = await Promise.allSettled(SERIES.map((id) => fetchSeries(id, fetcher)))
  const entries = SERIES.map((id, i) => {
    const r = results[i]
    if (r.status === "fulfilled") return [id, r.value] as const
    if (CORE.includes(id)) throw new Error(`Core series ${id} failed`)
    // Non-core gaps hide their own cards instead of taking the page down.
    return [id, new Map<string, number>() as Series] as const
  })
  return Object.fromEntries(entries) as Record<SeriesId, Series>
}

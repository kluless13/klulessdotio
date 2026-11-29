import { readFile } from "node:fs/promises"
import path from "node:path"
import { SERIES, type SeriesId } from "./types"

// Saved copies of the two sources, for e2e runs. Never used in production.
const FRED = { host: "fred.stlouisfed.org", path: "/graph/fredgraph.csv" } as const
const FOMC = { host: "www.federalreserve.gov", path: "/monetarypolicy/fomccalendars.htm" } as const

type Env = Partial<Record<"NODE_ENV" | "CURVE_FIXTURE_DIR", string>>

/** The fixture folder when CURVE_FIXTURE_DIR is set outside production, else null so the page fetches live data. */
export function fixtureDir(env: Env = process.env): string | null {
  if (env.NODE_ENV === "production") return null
  const dir = env.CURVE_FIXTURE_DIR?.trim()
  return dir ? dir : null
}

const isSeries = (id: string | null): id is SeriesId => id !== null && (SERIES as readonly string[]).includes(id)

/** The file for a source url, named only from the validated series id, or null for any other url. */
function fileFor(input: string): string | null {
  let url: URL
  try {
    url = new URL(input)
  } catch {
    return null
  }
  if (url.hostname === FOMC.host && url.pathname === FOMC.path) return "fomccalendars.html"
  if (url.hostname !== FRED.host || url.pathname !== FRED.path) return null
  const id = url.searchParams.get("id")
  return isSeries(id) ? `fred/${id}.csv` : null
}

const notFound = () => new Response(null, { status: 404 })

/** A fetch that answers the FRED and FOMC urls from `{dir}/fred/{SERIES}.csv` and `{dir}/fomccalendars.html`, and 404 for anything else. */
export function fixtureFetch(dir: string): typeof fetch {
  const root = path.resolve(dir)
  return async (input) => {
    const href = typeof input === "string" ? input : input instanceof URL ? input.href : input.url
    const file = fileFor(href)
    if (!file) return notFound()
    try {
      return new Response(await readFile(path.join(root, file), "utf8"), { status: 200 })
    } catch {
      return notFound()
    }
  }
}

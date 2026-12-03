import { readFile } from "node:fs/promises"
import path from "node:path"

// Saved copies of FRED and SEC data, for tests and e2e runs. Never used in production.
const FRED = { host: "fred.stlouisfed.org", path: "/graph/fredgraph.csv" } as const
const SEC = { host: "data.sec.gov", path: /^\/api\/xbrl\/companyfacts\/(CIK\d{10})\.json$/ } as const

type Env = Partial<Record<"NODE_ENV" | "INDEXES_FIXTURE_DIR", string>>

/** The fixture folder when INDEXES_FIXTURE_DIR is set outside production, else null so pages fetch live data. */
export function fixtureDir(env: Env = process.env): string | null {
  if (env.NODE_ENV === "production") return null
  const dir = env.INDEXES_FIXTURE_DIR?.trim()
  return dir ? dir : null
}

/** The file for a source url, named only from a validated id, or null for any other url. */
function fileFor(input: string): string | null {
  let url: URL
  try {
    url = new URL(input)
  } catch {
    return null
  }
  if (url.hostname === FRED.host && url.pathname === FRED.path) {
    const id = url.searchParams.get("id")
    return id && /^[A-Z0-9]+$/.test(id) ? `fred/${id}.csv` : null
  }
  const sec = url.hostname === SEC.host ? SEC.path.exec(url.pathname) : null
  return sec ? `sec/${sec[1]}.json` : null
}

const notFound = () => new Response(null, { status: 404 })

/** A fetch that answers FRED and SEC urls from `{dir}/fred/{ID}.csv` and `{dir}/sec/CIK{10 digits}.json`, and 404 for anything else. */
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

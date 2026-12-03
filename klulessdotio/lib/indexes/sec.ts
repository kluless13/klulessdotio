import { z } from "zod"
import { fetchText } from "./fetch"
import { CACHED, type Point, type Series } from "./types"

/** The SEC asks automated clients to name themselves. A contact can be added with SEC_USER_AGENT; none is hardcoded. */
export const SEC_DEFAULT_AGENT = "1tx.dev folk indexes (https://1tx.dev)"

// Companies file revenue under different tags over the years. The first tag that has a quarter wins.
const TAGS = ["RevenueFromContractWithCustomerExcludingAssessedTax", "Revenues", "SalesRevenueNet"] as const
const QUARTER = /^CY(\d{4})Q([1-4])$/
const YEAR = /^CY(\d{4})$/

const Fact = z.object({ val: z.number(), frame: z.string().optional() })
const Facts = z.object({
  facts: z.object({
    "us-gaap": z.record(z.object({ units: z.object({ USD: z.array(z.unknown()).optional() }).passthrough() }).passthrough()),
  }),
})

const quarterMonth = (year: string, q: number) => `${year}-${String(q * 3).padStart(2, "0")}`

function framed(json: unknown): { quarters: Map<string, number>; years: Map<string, number> } {
  const quarters = new Map<string, number>()
  const years = new Map<string, number>()
  const parsed = Facts.safeParse(json)
  if (!parsed.success) return { quarters, years }
  for (const tag of TAGS) {
    for (const raw of parsed.data.facts["us-gaap"][tag]?.units.USD ?? []) {
      const fact = Fact.safeParse(raw)
      if (!fact.success || !fact.data.frame) continue
      const { frame, val } = fact.data
      const q = QUARTER.exec(frame)
      if (q && !quarters.has(quarterMonth(q[1], Number(q[2])))) quarters.set(quarterMonth(q[1], Number(q[2])), val)
      const y = YEAR.exec(frame)
      if (y && !years.has(y[1])) years.set(y[1], val)
    }
  }
  return { quarters, years }
}

/** Quarterly revenue from SEC company facts. Q4 is the annual figure minus Q1 to Q3 when no Q4 was filed. Anything unreadable gives []. */
export function parseRevenue(json: unknown): Series {
  const { quarters, years } = framed(json)
  for (const [year, annual] of years) {
    const parts = [1, 2, 3].map((q) => quarters.get(quarterMonth(year, q)))
    const q4 = quarterMonth(year, 4)
    if (!quarters.has(q4) && parts.every((v) => v !== undefined)) {
      quarters.set(q4, annual - (parts as number[]).reduce((a, b) => a + b, 0))
    }
  }
  return [...quarters].map(([month, value]): Point => ({ month, value })).sort((a, b) => a.month.localeCompare(b.month))
}

export const secUrl = (cik: string) => `https://data.sec.gov/api/xbrl/companyfacts/CIK${cik.padStart(10, "0")}.json`

/** One company's quarterly revenue, cached a day under the "indexes" tag. */
export async function fetchRevenue(cik: string, fetcher: typeof fetch = fetch): Promise<Series> {
  if (!/^\d{1,10}$/.test(cik)) throw new Error(`Not a CIK: ${cik}`)
  const agent = process.env.SEC_USER_AGENT?.trim() || SEC_DEFAULT_AGENT
  const text = await fetchText(secUrl(cik), { ...CACHED, headers: { "User-Agent": agent } }, fetcher)
  return parseRevenue(JSON.parse(text))
}

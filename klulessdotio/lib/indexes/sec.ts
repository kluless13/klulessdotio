import { z } from "zod"
import { fetchText } from "./fetch"
import { addMonths } from "./months"
import { CACHED, type Point, type Series } from "./types"

/** The SEC asks automated clients to name themselves. A contact can be added with SEC_USER_AGENT; none is hardcoded. */
export const SEC_DEFAULT_AGENT = "1tx.dev folk indexes (https://1tx.dev)"

// Companies file revenue under different tags over the years. The first tag that has a quarter wins.
const TAGS = ["RevenueFromContractWithCustomerExcludingAssessedTax", "Revenues", "SalesRevenueNet"] as const
const QUARTER = /^CY(\d{4})Q([1-4])$/
const YEAR = /^CY(\d{4})$/

const DAY = /^\d{4}-\d{2}-\d{2}$/
const DAY_MS = 86_400_000
const Fact = z.object({ val: z.number(), frame: z.string().optional(), start: z.string().regex(DAY).optional(), end: z.string().regex(DAY).optional() })
const Facts = z.object({
  facts: z.object({
    "us-gaap": z.record(z.object({ units: z.object({ USD: z.array(z.unknown()).optional() }).passthrough() }).passthrough()),
  }),
})

/** A fact with its reporting period: a quarter is about 13 weeks, a year about 52. */
type Dated = { start: string; end: string; val: number }
type Collected = { quarters: Map<string, number>; years: Map<string, number>; annual: Dated[]; quarterly: Dated[] }

const quarterMonth = (year: string, q: number) => `${year}-${String(q * 3).padStart(2, "0")}`
const days = (d: Dated) => (Date.parse(d.end) - Date.parse(d.start)) / DAY_MS

/** The calendar quarter a period ending on `end` counts as. 52-week years can end a few days into the next month. */
function quarterOf(end: string): string {
  const d = new Date(Date.parse(end) - 15 * DAY_MS)
  return quarterMonth(String(d.getUTCFullYear()), Math.ceil((d.getUTCMonth() + 1) / 3))
}

function collect(json: unknown): Collected {
  const out: Collected = { quarters: new Map(), years: new Map(), annual: [], quarterly: [] }
  const parsed = Facts.safeParse(json)
  if (!parsed.success) return out
  for (const tag of TAGS) {
    for (const raw of parsed.data.facts["us-gaap"][tag]?.units.USD ?? []) {
      const fact = Fact.safeParse(raw)
      if (!fact.success) continue
      const { frame, val, start, end } = fact.data
      const q = frame ? QUARTER.exec(frame) : null
      if (q && !out.quarters.has(quarterMonth(q[1], Number(q[2])))) out.quarters.set(quarterMonth(q[1], Number(q[2])), val)
      if (start && end) {
        const dated = { start, end, val }
        if (days(dated) >= 350 && days(dated) <= 380) out.annual.push(dated)
        else if (days(dated) >= 80 && days(dated) <= 100) out.quarterly.push(dated)
        continue
      }
      // Undated facts can only be placed by their calendar frame.
      const y = frame ? YEAR.exec(frame) : null
      if (y && !out.years.has(y[1])) out.years.set(y[1], val)
    }
  }
  return out
}

/** The quarter missing from a dated year, worked out as the annual figure minus the three quarters filed inside it. */
function fromDated(quarters: ReadonlyMap<string, number>, annual: readonly Dated[], quarterly: readonly Dated[]): [string, number][] {
  return annual.flatMap((year): [string, number][] => {
    const inside = new Map<string, number>()
    for (const q of quarterly) if (q.start >= year.start && q.end <= year.end && !inside.has(quarterOf(q.end))) inside.set(quarterOf(q.end), q.val)
    const months = [9, 6, 3, 0].map((back) => addMonths(quarterOf(year.end), -back))
    const missing = months.filter((m) => !inside.has(m))
    if (inside.size !== 3 || missing.length !== 1 || quarters.has(missing[0])) return []
    return [[missing[0], year.val - [...inside.values()].reduce((a, b) => a + b, 0)]]
  })
}

/** For undated facts only: a calendar year's Q4 as the annual figure minus Q1 to Q3. */
function fromFrames(quarters: ReadonlyMap<string, number>, years: ReadonlyMap<string, number>): [string, number][] {
  return [...years].flatMap(([year, annual]): [string, number][] => {
    const parts = [1, 2, 3].map((q) => quarters.get(quarterMonth(year, q)))
    const q4 = quarterMonth(year, 4)
    if (quarters.has(q4) || parts.some((v) => v === undefined)) return []
    return [[q4, annual - (parts as number[]).reduce((a, b) => a + b, 0)]]
  })
}

/**
 * Quarterly revenue from SEC company facts. The quarter only an annual report covers (Q4, or June for a July to June
 * year) is the annual figure minus the three quarters filed inside that year's dates. Anything unreadable gives [].
 */
export function parseRevenue(json: unknown): Series {
  const { quarters, years, annual, quarterly } = collect(json)
  const dated = new Map([...quarters, ...fromDated(quarters, annual, quarterly)])
  const all = new Map([...dated, ...fromFrames(dated, years)])
  return [...all].map(([month, value]): Point => ({ month, value })).sort((a, b) => a.month.localeCompare(b.month))
}

export const secUrl = (cik: string) => `https://data.sec.gov/api/xbrl/companyfacts/CIK${cik.padStart(10, "0")}.json`

/** One company's quarterly revenue, cached a day under the "indexes" tag. */
export async function fetchRevenue(cik: string, fetcher: typeof fetch = fetch): Promise<Series> {
  if (!/^\d{1,10}$/.test(cik)) throw new Error(`Not a CIK: ${cik}`)
  const agent = process.env.SEC_USER_AGENT?.trim() || SEC_DEFAULT_AGENT
  const text = await fetchText(secUrl(cik), { ...CACHED, headers: { "User-Agent": agent } }, fetcher)
  return parseRevenue(JSON.parse(text))
}

import { readFileSync } from "node:fs"
import { afterEach, describe, expect, it, vi } from "vitest"
import { WORST_CASE_MS } from "@/lib/indexes/fetch"
import { fetchFred, fredAvailable } from "@/lib/indexes/fred"
import { fetchRevenue, parseRevenue, SEC_DEFAULT_AGENT } from "@/lib/indexes/sec"
import { fixtureDir, fixtureFetch } from "@/lib/indexes/fixtureFetch"

const FIXTURES = "tests/fixtures/indexes"
const csv = (body: string) => new Response(`observation_date,X\n${body}`)

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllEnvs()
})

describe("fetchFred", () => {
  it("parses FRED rows into months and drops '.' values", async () => {
    const fetcher = vi.fn(async (..._args: unknown[]) => csv("2024-01-01,1.5\n2024-02-01,.\n2024-03-01,2\n"))
    expect(await fetchFred("X", fetcher as unknown as typeof fetch)).toEqual([
      { month: "2024-01", value: 1.5 },
      { month: "2024-03", value: 2 },
    ])
    expect(String(fetcher.mock.calls[0][0])).toBe("https://fred.stlouisfed.org/graph/fredgraph.csv?id=X&cosd=1970-01-01")
    expect(fetcher.mock.calls[0][1]).toMatchObject({ next: { revalidate: 86400, tags: ["indexes"] } })
  })

  // Every page asks for USREC once per lead index; on a cold cache those used to go out as separate requests.
  it("shares one request between callers asking for the same series at once", async () => {
    const fetcher = vi.fn(async (..._args: unknown[]) => csv("2024-01-01,1\n"))
    const [a, b] = await Promise.all([fetchFred("USREC", fetcher as unknown as typeof fetch), fetchFred("USREC", fetcher as unknown as typeof fetch)])
    expect(a).toEqual(b)
    expect(fetcher).toHaveBeenCalledTimes(1)
  })

  it("asks again once the shared request has finished, so nothing goes stale in memory", async () => {
    const fetcher = vi.fn(async (..._args: unknown[]) => csv("2024-01-01,1\n"))
    await fetchFred("USREC", fetcher as unknown as typeof fetch)
    await fetchFred("USREC", fetcher as unknown as typeof fetch)
    expect(fetcher).toHaveBeenCalledTimes(2)
  })

  it("doesn't share between different start dates", async () => {
    const fetcher = vi.fn(async (..._args: unknown[]) => csv("2024-01-01,1\n"))
    await Promise.all([fetchFred("USREC", fetcher as unknown as typeof fetch), fetchFred("USREC", fetcher as unknown as typeof fetch, "1854-12-01")])
    expect(fetcher).toHaveBeenCalledTimes(2)
  })

  it("retries a 503 then succeeds", async () => {
    vi.useFakeTimers()
    const fetcher = vi.fn().mockResolvedValueOnce(new Response("busy", { status: 503 })).mockResolvedValueOnce(csv("2024-01-01,3\n"))
    const result = fetchFred("X", fetcher as unknown as typeof fetch)
    await vi.runAllTimersAsync()
    expect(await result).toEqual([{ month: "2024-01", value: 3 }])
    expect(fetcher).toHaveBeenCalledTimes(2)
  })

  it("tries a busy source four times, with longer pauses, before giving up", async () => {
    vi.useFakeTimers()
    const busy = () => new Response("busy", { status: 503 })
    const fetcher = vi.fn().mockResolvedValueOnce(busy()).mockResolvedValueOnce(busy()).mockResolvedValueOnce(busy()).mockResolvedValueOnce(csv("2024-01-01,4\n"))
    const result = fetchFred("X", fetcher as unknown as typeof fetch)
    await vi.advanceTimersByTimeAsync(2000)
    expect(fetcher).toHaveBeenCalledTimes(3)
    await vi.runAllTimersAsync()
    expect(await result).toEqual([{ month: "2024-01", value: 4 }])
    expect(fetcher).toHaveBeenCalledTimes(4)
  })

  // A route that waits on a source has to outlast every try, or Vercel cuts it off before it can answer.
  it("routes that wait on a source allow time for every try", () => {
    expect(WORST_CASE_MS).toBe(8000 * 4 + 500 + 1500 + 4000)
    for (const file of ["app/api/cron/indexes/route.ts", "app/api/indexes/card/route.tsx"]) {
      const seconds = Number(/export const maxDuration = (\d+)/.exec(readFileSync(file, "utf8"))?.[1])
      expect(seconds * 1000, file).toBeGreaterThan(WORST_CASE_MS)
    }
  })

  it("does not retry a 404", async () => {
    const fetcher = vi.fn(async () => new Response("gone", { status: 404 }))
    await expect(fetchFred("X", fetcher as unknown as typeof fetch)).rejects.toThrow("404")
    expect(fetcher).toHaveBeenCalledTimes(1)
  })

  it("rejects an id that isn't a FRED series id", async () => {
    const fetcher = vi.fn()
    await expect(fetchFred("../X", fetcher as unknown as typeof fetch)).rejects.toThrow()
    expect(fetcher).not.toHaveBeenCalled()
  })
})

describe("fredAvailable", () => {
  it("is true when USREC answers past the cache", async () => {
    const fetcher = vi.fn(async (..._args: unknown[]) => csv("2024-01-01,0\n"))
    expect(await fredAvailable(fetcher as unknown as typeof fetch)).toBe(true)
    expect(String(fetcher.mock.calls[0][0])).toContain("id=USREC")
    expect(fetcher.mock.calls[0][1]).toMatchObject({ cache: "no-store" })
  })

  it("is false when USREC is empty", async () => {
    const fetcher = vi.fn(async () => csv(""))
    expect(await fredAvailable(fetcher as unknown as typeof fetch)).toBe(false)
  })
})

const fact = (frame: string, val: number) => ({ val, frame, form: "10-Q" })
const facts = {
  facts: {
    "us-gaap": {
      Revenues: { units: { USD: [fact("CY2019Q1", 10), fact("CY2019Q2", 11), fact("CY2019Q3", 12)] } },
      RevenueFromContractWithCustomerExcludingAssessedTax: { units: { USD: [{ val: 50, frame: "CY2019", form: "10-K" }] } },
      SalesRevenueNet: { units: { USD: [fact("CY2018Q4", 9), fact("CY2019Q1", 999)] } },
    },
  },
}

describe("parseRevenue", () => {
  it("stitches quarterly revenue across tags, by frame, deriving Q4 from the annual figure", () => {
    expect(parseRevenue(facts)).toEqual([
      { month: "2018-12", value: 9 },
      { month: "2019-03", value: 10 },
      { month: "2019-06", value: 11 },
      { month: "2019-09", value: 12 },
      { month: "2019-12", value: 17 },
    ])
  })

  // Estée Lauder's year runs July to June. Its fourth quarter is only in the annual 10-K, so June went missing.
  it("recovers a fiscal year's missing quarter from the annual figure and its dates", () => {
    const q = (start: string, end: string, frame: string, val: number) => ({ start, end, val, frame, form: "10-Q" })
    const fiscal = {
      facts: {
        "us-gaap": {
          Revenues: {
            units: {
              USD: [
                q("2020-07-01", "2020-09-30", "CY2020Q3", 3562),
                q("2020-10-01", "2020-12-31", "CY2020Q4", 4853),
                q("2021-01-01", "2021-03-31", "CY2021Q1", 3864),
                { start: "2020-07-01", end: "2021-06-30", val: 16215, frame: "CY2021", form: "10-K" },
              ],
            },
          },
        },
      },
    }
    const series = parseRevenue(fiscal)
    expect(series.find((p) => p.month === "2021-06")?.value).toBe(3936)
    // A July to June year must never be read as a calendar year: no made-up December.
    expect(series.map((p) => p.month)).toEqual(["2020-09", "2020-12", "2021-03", "2021-06"])
  })

  it("recovers a missing quarter in the middle of the year, and from a 52-week year ending in early January", () => {
    const q = (start: string, end: string, frame: string, val: number) => ({ start, end, val, frame, form: "10-Q" })
    const usd = (USD: unknown[]) => ({ facts: { "us-gaap": { Revenues: { units: { USD } } } } })
    const middle = usd([q("2020-07-01", "2020-09-30", "CY2020Q3", 1), q("2021-01-01", "2021-03-31", "CY2021Q1", 3), q("2021-04-01", "2021-06-30", "CY2021Q2", 4), { start: "2020-07-01", end: "2021-06-30", val: 10, form: "10-K" }])
    expect(parseRevenue(middle).map((p) => [p.month, p.value])).toEqual([["2020-09", 1], ["2020-12", 2], ["2021-03", 3], ["2021-06", 4]])
    const weeks = usd([q("2021-01-03", "2021-04-03", "CY2021Q1", 1), q("2021-04-04", "2021-07-03", "CY2021Q2", 2), q("2021-07-04", "2021-10-02", "CY2021Q3", 3), { start: "2021-01-03", end: "2022-01-01", val: 10, frame: "CY2021", form: "10-K" }])
    expect(parseRevenue(weeks).map((p) => [p.month, p.value])).toEqual([["2021-03", 1], ["2021-06", 2], ["2021-09", 3], ["2021-12", 4]])
  })

  it("fills Estée Lauder's June 2021 quarter in the saved filings", async () => {
    const series = await fetchRevenue("1001250", fixtureFetch(FIXTURES))
    expect(series.find((p) => p.month === "2021-06")?.value).toBe(3_936_000_000)
  })

  it("returns an empty series for junk JSON", () => {
    expect(parseRevenue({ nope: 1 })).toEqual([])
    expect(parseRevenue(null)).toEqual([])
    expect(parseRevenue({ facts: { "us-gaap": { Revenues: { units: { USD: [{ val: "x", frame: "CY2019Q1" }] } } } } })).toEqual([])
  })
})

describe("fetchRevenue", () => {
  it("sends the SEC User-Agent and never an email by default", async () => {
    const fetcher = vi.fn(async (..._args: unknown[]) => Response.json(facts))
    await fetchRevenue("935419", fetcher as unknown as typeof fetch)
    expect(String(fetcher.mock.calls[0][0])).toBe("https://data.sec.gov/api/xbrl/companyfacts/CIK0000935419.json")
    const init = fetcher.mock.calls[0][1] as RequestInit
    expect(new Headers(init.headers).get("User-Agent")).toBe("1tx.dev folk indexes (https://1tx.dev)")
    expect(SEC_DEFAULT_AGENT).not.toContain("@")
    expect(init).toMatchObject({ next: { revalidate: 86400, tags: ["indexes"] } })
  })

  it("uses SEC_USER_AGENT when it is set", async () => {
    vi.stubEnv("SEC_USER_AGENT", "Example app contact@example.com")
    const fetcher = vi.fn(async (..._args: unknown[]) => Response.json(facts))
    await fetchRevenue("935419", fetcher as unknown as typeof fetch)
    expect(new Headers((fetcher.mock.calls[0][1] as RequestInit).headers).get("User-Agent")).toBe("Example app contact@example.com")
  })

  // RCI's year runs October to September; its first quarter in the file, Oct to Dec 2009, comes from the FY2010 total.
  it("RCI fixture covers Dec 2009 to 2026Q2", async () => {
    const s = await fetchRevenue("935419", fixtureFetch(FIXTURES))
    expect(s[0]).toEqual({ month: "2009-12", value: 74_063_000 - 20_069_000 - 18_022_000 - 19_131_000 })
    expect(s.at(-1)!.month).toBe("2026-06")
  })

  it("Hanes fixture ends at 2025Q3", async () => {
    const s = await fetchRevenue("1359841", fixtureFetch(FIXTURES))
    expect(s.at(-1)!.month).toBe("2025-09")
  })
})

describe("fixtures", () => {
  it("are off in production and need a folder", () => {
    expect(fixtureDir({ NODE_ENV: "production", INDEXES_FIXTURE_DIR: "x" })).toBeNull()
    expect(fixtureDir({ NODE_ENV: "development", INDEXES_FIXTURE_DIR: " " })).toBeNull()
    expect(fixtureDir({ NODE_ENV: "test", INDEXES_FIXTURE_DIR: "x" })).toBe("x")
  })

  it("answers saved FRED files and refuses anything else", async () => {
    const f = fixtureFetch(FIXTURES)
    expect((await f("https://fred.stlouisfed.org/graph/fredgraph.csv?id=USREC&cosd=1970-01-01")).status).toBe(200)
    expect((await f("https://fred.stlouisfed.org/graph/fredgraph.csv?id=../USREC")).status).toBe(404)
    expect((await f("https://fred.stlouisfed.org/graph/fredgraph.csv?id=NOPE")).status).toBe(404)
    expect((await f("https://example.com/sec/CIK0000935419.json")).status).toBe(404)
    expect((await f("https://data.sec.gov/api/xbrl/companyfacts/CIK00009354190.json")).status).toBe(404)
  })
})

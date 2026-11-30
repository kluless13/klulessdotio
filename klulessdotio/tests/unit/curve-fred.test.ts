import { describe, expect, it, vi } from "vitest"
import { readFileSync } from "node:fs"
import path from "node:path"
import { SERIES } from "@/lib/curve/types"
import { fetchAll, fetchSeries, parseFredCsv } from "@/lib/curve/fred"

const fixture = (id: string) => readFileSync(path.join(process.cwd(), "tests/fixtures/curve/fred", `${id}.csv`), "utf8")
const okFetcher = (body: string) => vi.fn(async () => new Response(body, { status: 200 })) as unknown as typeof fetch

describe("parseFredCsv", () => {
  it("skips dots and empty values", () => {
    const s = parseFredCsv("observation_date,DGS2\n2026-01-01,.\n2026-01-02,3.5\n2026-01-03,\n2026-01-04,3.6\n")
    expect([...s.entries()]).toEqual([["2026-01-02", 3.5], ["2026-01-04", 3.6]])
  })
  it("reads the DGS2 fixture", () => {
    const s = parseFredCsv(fixture("DGS2"))
    expect(s.get("2026-02-27")).toBe(3.38)
    expect(s.get("2026-11-25")).toBe(4.61)
  })
})

describe("fetchSeries", () => {
  it("asks FRED with the cache options", async () => {
    const f = okFetcher("observation_date,DGS2\n2026-01-02,3.5\n")
    const s = await fetchSeries("DGS2", f)
    expect(s.get("2026-01-02")).toBe(3.5)
    expect(f).toHaveBeenCalledWith(
      "https://fred.stlouisfed.org/graph/fredgraph.csv?id=DGS2&cosd=2014-01-01",
      expect.objectContaining({ next: { revalidate: 86400, tags: ["curve"] } }),
    )
  })
  it("passes an abort signal and times out a body that never ends", async () => {
    vi.useFakeTimers()
    try {
      const f = vi.fn(async () => new Response(new ReadableStream({ start() {} }))) as unknown as typeof fetch
      const got = fetchSeries("DGS2", f)
      const settled = got.catch((error: unknown) => error)
      await vi.advanceTimersByTimeAsync(15000)
      expect(await settled).toBeInstanceOf(Error)
      expect(f).toHaveBeenCalledWith(expect.any(String), expect.objectContaining({ signal: expect.any(AbortSignal) }))
    } finally {
      vi.useRealTimers()
    }
  })
  it("throws on a bad status", async () => {
    const f = vi.fn(async () => new Response("no", { status: 500 })) as unknown as typeof fetch
    await expect(fetchSeries("DGS2", f)).rejects.toThrow()
  })
})

describe("fetchAll", () => {
  const csv = "observation_date,X\n2026-01-02,1\n"
  it("returns every series", async () => {
    const all = await fetchAll(okFetcher(csv))
    expect(Object.keys(all).sort()).toEqual([...SERIES].sort())
  })
  it("rejects when a core yield fails", async () => {
    const f = vi.fn(async (url: string) =>
      url.includes("id=DGS10&") ? new Response("no", { status: 500 }) : new Response(csv)) as unknown as typeof fetch
    await expect(fetchAll(f)).rejects.toThrow()
  })
  it("tolerates a non-core failure with an empty series", async () => {
    const f = vi.fn(async (url: string) =>
      url.includes("id=SOFR&") ? new Response("no", { status: 500 }) : new Response(csv)) as unknown as typeof fetch
    const all = await fetchAll(f)
    expect(all.SOFR.size).toBe(0)
    expect(all.DGS2.size).toBe(1)
  })
})

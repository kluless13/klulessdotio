import { describe, expect, it, vi } from "vitest"
import { readFileSync } from "node:fs"
import path from "node:path"
import { fetchFomcDays, nextMeeting, parseFomcCalendar } from "@/lib/curve/fomc"

const html = readFileSync(path.join(process.cwd(), "tests/fixtures/curve/fomccalendars.html"), "utf8")
const days = parseFomcCalendar(html)

describe("parseFomcCalendar", () => {
  it("includes scheduled decision days", () => {
    for (const d of ["2026-09-16", "2026-12-09", "2027-11-17", "2024-05-01"]) expect(days).toContain(d)
  })
  it("excludes the 2025 notation vote", () => {
    expect(html).toContain("22 (notation vote)")
    expect(days).not.toContain("2025-08-22")
    expect(days).toContain("2025-07-30")
  })
  it("is ascending and unique", () => {
    expect(days).toEqual([...new Set(days)].sort())
  })
  it("handles an Apr/May meeting and skips a notation vote in synthetic html", () => {
    const h = `2020 FOMC Meetings
      <div class="fomc-meeting__month"><strong>Apr/May</strong></div><div class="fomc-meeting__date">30-1</div>
      <div class="fomc-meeting__month"><strong>June</strong></div><div class="fomc-meeting__date">10 (notation vote)</div>
      <div class="fomc-meeting__month"><strong>July</strong></div><div class="fomc-meeting__date">28-29</div>`
    expect(parseFomcCalendar(h)).toEqual(["2020-05-01", "2020-07-29"])
  })
})

describe("nextMeeting", () => {
  it("finds the next day strictly after today", () => {
    expect(nextMeeting("2026-11-25", days)).toBe("2026-12-09")
    expect(nextMeeting("2026-12-09", days)).not.toBe("2026-12-09")
  })
  it("returns null after the last published day", () => {
    expect(nextMeeting(days[days.length - 1], days)).toBeNull()
  })
  it("returns null for an old as-of day the page no longer lists, rather than a meeting years later", () => {
    expect(days[0] > "2019-12-31").toBe(true)
    expect(nextMeeting("2019-08-01", days)).toBeNull()
  })
  it("keeps a meeting up to 63 days out and drops one further away", () => {
    expect(nextMeeting("2026-10-07", ["2026-12-09"])).toBe("2026-12-09")
    expect(nextMeeting("2026-10-06", ["2026-12-09"])).toBeNull()
  })
})

describe("fetchFomcDays", () => {
  it("resolves to [] when the fetch rejects", async () => {
    const f = vi.fn(async () => { throw new Error("down") }) as unknown as typeof fetch
    await expect(fetchFomcDays(f)).resolves.toEqual([])
  })
  it("resolves to [] on a bad status", async () => {
    const f = vi.fn(async () => new Response("x", { status: 503 })) as unknown as typeof fetch
    await expect(fetchFomcDays(f)).resolves.toEqual([])
  })
  it("aborts the request and resolves to [] when the page hangs, body included", async () => {
    vi.useFakeTimers()
    try {
      const f = vi.fn(async () => new Response(new ReadableStream({ start() {} }))) as unknown as typeof fetch
      const got = fetchFomcDays(f)
      await vi.advanceTimersByTimeAsync(15000)
      await expect(got).resolves.toEqual([])
      expect(f).toHaveBeenCalledWith(expect.any(String), expect.objectContaining({ signal: expect.any(AbortSignal) }))
    } finally {
      vi.useRealTimers()
    }
  })
  it("parses the page and sends the user agent and cache options", async () => {
    const f = vi.fn(async () => new Response(html)) as unknown as typeof fetch
    const got = await fetchFomcDays(f)
    expect(got).toContain("2026-12-09")
    expect(f).toHaveBeenCalledWith(
      "https://www.federalreserve.gov/monetarypolicy/fomccalendars.htm",
      expect.objectContaining({ headers: { "User-Agent": "curve-blocks" }, next: { revalidate: 86400, tags: ["curve"] } }),
    )
  })
})

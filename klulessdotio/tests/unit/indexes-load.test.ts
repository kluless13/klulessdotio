import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { fixtureFetch } from "@/lib/indexes/fixtureFetch"
import { headline } from "@/lib/indexes/headline"
import { fetchFred } from "@/lib/indexes/fred"
import { FAILED_LINE, loadIndex, loadRecessions, loadScoreboard, type PanelData } from "@/lib/indexes/load"
import { NBER } from "@/lib/indexes/nber"
import { recessions } from "@/lib/indexes/recessions"
import { indexBySlug } from "@/lib/indexes/catalogue"
import { addMonths } from "@/lib/indexes/months"
import type { Series } from "@/lib/indexes/types"

const DIR = "tests/fixtures/indexes"
const fixtures = fixtureFetch(DIR)

/** The fixtures, except urls containing `broken` answer 404, which is never retried, so these tests stay quick. */
const failing = (broken: string): typeof fetch => async (input, init) => {
  const href = typeof input === "string" ? input : input instanceof URL ? input.href : input.url
  return href.includes(broken) ? new Response("down", { status: 404 }) : fixtures(input, init)
}

beforeEach(() => vi.stubEnv("INDEXES_FIXTURE_DIR", DIR))
afterEach(() => {
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
})

describe("bundled NBER dates", () => {
  it("match what USREC gives from 1970", async () => {
    const usrec = await fetchFred("USREC", fixtures)
    expect(NBER.filter((r) => r.start >= "1970-01")).toEqual(recessions(usrec))
  })

  it("go back to FRED's first USREC month and have the Great Depression and 2020", () => {
    expect(NBER).toHaveLength(35)
    expect(NBER[0]).toEqual({ peak: "1854-11", start: "1854-12", trough: "1854-12", label: "1854" })
    expect(NBER).toContainEqual({ peak: "1929-08", start: "1929-09", trough: "1933-03", label: "1929" })
    expect(NBER.at(-1)).toEqual({ peak: "2020-02", start: "2020-03", trough: "2020-04", label: "2020" })
  })

  it("stand in for USREC on the skyscrapers chart", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {})
    expect(await loadRecessions(failing("USREC"))).toEqual(NBER)
  })
})

describe("loadIndex", () => {
  it("loads RV with its headline and lead times", async () => {
    const view = await loadIndex("rv-shipments")
    expect(view?.headline).toEqual({ value: "−59%", caption: "travel trailers since Jan 2022, with no recession", noRecession: true })
    expect(view?.leads?.map((l) => (l.result === "lead" ? l.months : l.result))).toEqual([18, 9, 6, 15, "no clear peak", 10])
    expect(view?.troughs).toHaveLength(6)
    expect(view?.panels.map((p) => p.failed)).toEqual([false, false])
    expect(view?.first).toBe("1972-01")
    expect(view?.recessions.length).toBeGreaterThan(6)
  })

  it("returns null for an unknown slug", async () => {
    expect(await loadIndex("big-mac")).toBeNull()
  })

  it("marks one failed panel and still loads the other", async () => {
    const view = await loadIndex("rv-shipments", failing("IPN336213S"))
    expect(view?.panels[0]).toMatchObject({ failed: false })
    expect(view?.panels[0].series.length).toBeGreaterThan(500)
    expect(view?.panels[1]).toMatchObject({ failed: true, series: [] })
    expect(view?.leads).not.toBeNull()
  })

  // On Vercel the USREC request sometimes fails, which blanked every backtest on the page at once.
  it("falls back to the bundled NBER dates when USREC fails, so the backtests still run", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {})
    const live = await loadIndex("rv-shipments")
    const view = await loadIndex("rv-shipments", failing("USREC"))
    expect(view?.recessions).toEqual(live?.recessions)
    expect(view?.leads).toEqual(live?.leads)
    expect(view?.troughs).toEqual(live?.troughs)
    expect(view?.panels.every((p) => !p.failed)).toBe(true)
  })

  // The bundled dates can't know about a recession NBER announced after they were saved.
  it("never says 'with no recession' from the bundled dates alone", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {})
    const live = await loadIndex("rv-shipments")
    expect(live?.headline?.noRecession).toBe(true)
    const view = await loadIndex("rv-shipments", failing("USREC"))
    expect(view?.headline?.value).toBe(live?.headline?.value)
    expect(view?.headline?.noRecession).toBe(false)
    expect(view?.headline?.caption).not.toContain("no recession")
  })

  it("scores every lead index from the bundled dates when USREC fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {})
    const live = await loadScoreboard()
    const rows = await loadScoreboard(failing("USREC"))
    expect(rows).toEqual(live)
    expect(rows.every((r) => r.leads !== null || r.rose !== null)).toBe(true)
  })

  it("says which source failed and why in the server log", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {})
    await loadIndex("copper", failing("PCOPPUSDM"))
    expect(error).toHaveBeenCalledWith(expect.stringMatching(/PCOPPUSDM.*returned 404/))
  })

  it("has no headline when the main panel fails", async () => {
    const view = await loadIndex("rv-shipments", failing("IPG336214S"))
    expect(view?.headline).toBeNull()
    expect(view?.leads).toBeNull()
    expect(view?.first).toBe("1972-01")
  })

  it("loads a story index with no fetch at all", async () => {
    const spy = vi.fn(fixtures)
    const view = await loadIndex("hemline", spy)
    expect(spy).not.toHaveBeenCalled()
    expect(view).toMatchObject({ panels: [], recessions: [], leads: null, headline: null, first: null, last: null })
  })

  it("lipstick reads the spending share and Estée Lauder from SEC filings", async () => {
    const view = await loadIndex("lipstick")
    expect(view?.rose).toEqual({ rose: 3, total: 3 })
    expect(view?.leads).toBeNull()
    expect(view?.panels[1].series.length).toBeGreaterThan(40)
    expect(view?.first).toBe("1992-01")
  })

  it("the Sahm rule shows its latest reading", async () => {
    const view = await loadIndex("sahm")
    expect(view?.headline?.caption).toMatch(/^latest reading, [A-Z][a-z]{2} \d{4}$/)
    expect(view?.headline?.value).toMatch(/^−?\d\.\d{2}$/)
    expect(view?.headline?.noRecession).toBe(false)
  })

  it("never throws when every source is down", async () => {
    const view = await loadIndex("copper", async () => new Response("down", { status: 404 }))
    expect(view?.panels[0].failed).toBe(true)
    expect(view?.headline).toBeNull()
  })
}, 20_000)

describe("headline", () => {
  const def = indexBySlug("copper")!
  const panel = (series: Series): PanelData[] => [{ panel: def.panels[0], series, failed: false }]
  const monthly = (from: string, values: number[]): Series => values.map((value, i) => ({ month: addMonths(from, i), value }))

  it("uses a true minus sign and no decimals", () => {
    expect(headline(def, panel(monthly("2024-01", [100, 120, 80.4])), [])?.value).toBe("−33%")
  })

  it("says nothing about recessions when one began after the peak", () => {
    const rec = [{ peak: "2024-02", start: "2024-03", trough: "2024-04", label: "2024" }]
    expect(headline(def, panel(monthly("2024-01", [100, 120, 90, 80])), rec)).toEqual({
      value: "−33%",
      caption: "copper price since Feb 2024",
      noRecession: false,
    })
  })

  // A high in a recession's first month, then a fall during it, is that recession, not a false alarm.
  it("counts a recession that was under way at the high", () => {
    const rec = [{ peak: "2024-01", start: "2024-02", trough: "2024-05", label: "2024" }]
    expect(headline(def, panel(monthly("2024-01", [100, 120, 90, 80])), rec)?.noRecession).toBe(false)
  })

  it("still says no recession when the only one ended before the high", () => {
    const rec = [{ peak: "2023-01", start: "2023-02", trough: "2023-05", label: "2023" }]
    expect(headline(def, panel(monthly("2024-01", [100, 120, 90, 80])), rec)?.noRecession).toBe(true)
  })

  it("counts up from the 5-year low when the latest reading is the high", () => {
    expect(headline(def, panel(monthly("2024-01", [100, 80, 120])), [])).toEqual({ value: "+50%", caption: "copper price since Feb 2024", noRecession: false })
  })

  it("only looks back 5 years", () => {
    const values = [500, ...Array(70).fill(100), 50]
    expect(headline(def, panel(monthly("2015-01", values)), [])?.value).toBe("−50%")
  })

  it("is null for data and story tiers", () => {
    expect(headline(indexBySlug("stripper")!, panel(monthly("2024-01", [1, 2])), [])).toBeNull()
    expect(headline(indexBySlug("hemline")!, [], [])).toBeNull()
  })
})

describe("loadScoreboard", () => {
  it("has the 7 lead indexes in catalogue order", async () => {
    const rows = await loadScoreboard()
    expect(rows.map((r) => r.slug)).toEqual(["rv-shipments", "heavy-trucks", "lipstick", "copper", "cardboard-boxes", "truck-freight", "haircuts"])
    expect(rows[2]).toMatchObject({ name: "Lipstick", leads: null, rose: { rose: 3, total: 3 } })
    expect(rows[0].leads).toHaveLength(6)
  })
})

describe("turn month and moves", () => {
  it("RV's view carries the month its headline counts from", async () => {
    expect((await loadIndex("rv-shipments"))?.peak).toBe("2022-01")
    expect((await loadIndex("hemline"))?.peak).toBeNull()
  })

  it("lipstick's scoreboard row carries its per-recession moves", async () => {
    const rows = await loadScoreboard()
    expect(rows[2].moves?.filter((m) => m.result === "rose")).toHaveLength(3)
    expect(rows[0].moves).toBeNull()
  })
})

it("has the plain failure line", () => {
  expect(FAILED_LINE).toBe("The data source didn't answer. Try again later.")
})

import { afterEach, describe, expect, it, vi } from "vitest"
import { fixtureDir, fixtureFetch } from "@/lib/curve/fixtureFetch"
import { loadSnapshot } from "@/lib/curve/load"

const DIR = "tests/fixtures/curve"
const FRED = "https://fred.stlouisfed.org/graph/fredgraph.csv"
const FOMC = "https://www.federalreserve.gov/monetarypolicy/fomccalendars.htm"

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

describe("fixtureDir", () => {
  it("is off in production even when the folder is set", () => {
    expect(fixtureDir({ NODE_ENV: "production", CURVE_FIXTURE_DIR: DIR })).toBeNull()
  })

  it("is off in development when the folder is not set or blank", () => {
    expect(fixtureDir({ NODE_ENV: "development" })).toBeNull()
    expect(fixtureDir({ NODE_ENV: "development", CURVE_FIXTURE_DIR: "  " })).toBeNull()
  })

  it("is on in development when the folder is set", () => {
    expect(fixtureDir({ NODE_ENV: "development", CURVE_FIXTURE_DIR: DIR })).toBe(DIR)
  })
})

describe("fixtureFetch", () => {
  const read = fixtureFetch(DIR)

  it("answers a FRED url with that series' csv", async () => {
    const res = await read(`${FRED}?id=DGS2&cosd=2014-01-01`)
    expect(res.status).toBe(200)
    const text = await res.text()
    expect(text.startsWith("observation_date,DGS2")).toBe(true)
    expect(text).toContain("2026-11-25,4.61")
  })

  it("answers the FOMC calendar url with the saved page", async () => {
    const res = await read(new URL(FOMC))
    expect(res.status).toBe(200)
    expect(await res.text()).toContain("FOMC Meetings")
  })

  it("answers 404 for a series outside the list, so no request text reaches a path", async () => {
    for (const id of ["../../package.json", "DGS2/../DGS5", "NOPE", ""]) {
      const res = await read(`${FRED}?id=${encodeURIComponent(id)}`)
      expect(res.status, id).toBe(404)
    }
  })

  it("answers 404 for any other host or path", async () => {
    expect((await read("https://example.com/graph/fredgraph.csv?id=DGS2")).status).toBe(404)
    expect((await read("https://fred.stlouisfed.org/other?id=DGS2")).status).toBe(404)
    expect((await read("not a url")).status).toBe(404)
  })

  it("answers 404 when the folder has no such file", async () => {
    const res = await fixtureFetch("tests/fixtures/missing")(`${FRED}?id=DGS2`)
    expect(res.status).toBe(404)
  })
})

describe("loadSnapshot with fixtures", () => {
  it("reads the fixture folder in development and never calls the network", async () => {
    const network = vi.fn(() => Promise.reject(new Error("network")))
    vi.stubGlobal("fetch", network)
    vi.stubEnv("NODE_ENV", "development")
    vi.stubEnv("CURVE_FIXTURE_DIR", DIR)
    const loaded = await loadSnapshot({})
    expect("error" in loaded).toBe(false)
    if ("error" in loaded) return
    expect(loaded.snapshot.asof).toBe("2026-11-25")
    expect(network).not.toHaveBeenCalled()
  })

  it("uses the network in production even when the folder is set", async () => {
    const network = vi.fn(() => Promise.reject(new Error("network")))
    vi.stubGlobal("fetch", network)
    vi.stubEnv("NODE_ENV", "production")
    vi.stubEnv("CURVE_FIXTURE_DIR", DIR)
    vi.spyOn(console, "error").mockImplementation(() => undefined)
    const loaded = await loadSnapshot({})
    expect(loaded).toEqual({ error: true })
    expect(network).toHaveBeenCalled()
  })
})

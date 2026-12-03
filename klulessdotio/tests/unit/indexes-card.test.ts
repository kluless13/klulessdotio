// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest"
import { readFileSync } from "node:fs"
import { indexCard, cardPath, isCardSlug } from "@/lib/indexes/card"
import { cardPath as clientCardPath } from "@/lib/indexes/cardPath"
import { fixtureFetch } from "@/lib/indexes/fixtureFetch"
import { loadIndex, type IndexView } from "@/lib/indexes/load"

const fixtures = fixtureFetch("tests/fixtures/indexes")
const CACHE = "public, s-maxage=86400, stale-while-revalidate=86400"
const PNG_SIGNATURE = [137, 80, 78, 71, 13, 10, 26, 10]

let rv: IndexView
let hemline: IndexView

beforeAll(async () => {
  vi.stubEnv("INDEXES_FIXTURE_DIR", "tests/fixtures/indexes")
  rv = (await loadIndex("rv-shipments", fixtures))!
  hemline = (await loadIndex("hemline", fixtures))!
})
afterAll(() => vi.unstubAllEnvs())

const get = async (qs: string) => {
  const { GET } = await import("@/app/api/indexes/card/route")
  return GET(new Request(`https://1tx.dev/api/indexes/card?${qs}`))
}

describe("indexCard", () => {
  it("builds the RV card from the page's own numbers", () => {
    const card = indexCard(rv, "2026-12-02")!
    expect(card.value).toBe("−59%")
    expect(card.chip).toBe("False alarm, so far")
    expect(card.footer).toBe("1tx.dev/indexes")
    expect(card.title).toBe(rv.def.name)
    expect(card.caption).toBe("travel trailers since Jan 2022")
    expect(card.date).toBe("2 Dec 2026")
    expect(card.read).toMatch(/^Peaked /)
    expect(card.note).toMatch(/^[A-Z][a-z]{2} \d{4} to [A-Z][a-z]{2} \d{4} · FRED [A-Z0-9]+.* · lead times are our calculation$/)
    expect(card.visual.kind).toBe("spark")
    expect(card.visual.kind === "spark" && card.visual.values.length).toBeGreaterThan(24)
    expect(JSON.stringify(card)).not.toMatch(/[–—]/)
  })

  it("has no card for a story index", () => {
    expect(indexCard(hemline, "2026-12-02")).toBeNull()
  })

  it("only allows indexes with a live headline", () => {
    expect(isCardSlug("rv-shipments")).toBe(true)
    expect(isCardSlug("hemline")).toBe(false)
    expect(isCardSlug("sahm")).toBe(false)
    expect(isCardSlug("../etc")).toBe(false)
    expect(cardPath("rv-shipments", { hour: 12, weather: "clear" })).toBe("/api/indexes/card?id=rv-shipments")
    expect(cardPath("rv-shipments", { hour: 22, weather: "rain" })).toBe("/api/indexes/card?id=rv-shipments&hour=22&weather=rain")
  })

  // The share button runs in the browser. Importing card.ts there pulled every index's copy and data into the bundle.
  it("gives the share button a card path that doesn't bring the catalogue into the browser", () => {
    expect(clientCardPath("rv-shipments", { hour: 22, weather: "rain" })).toBe(cardPath("rv-shipments", { hour: 22, weather: "rain" }))
    const imports = (file: string) => [...readFileSync(file, "utf8").matchAll(/from "([^"]+)"/g)].map((m) => m[1])
    expect(imports("components/indexes/ShareButton.tsx")).not.toContain("@/lib/indexes/card")
    expect(imports("components/indexes/ShareButton.tsx")).toContain("@/lib/indexes/cardPath")
    expect(imports("lib/indexes/cardPath.ts").filter((m) => m.includes("catalogue") || m.includes("content"))).toEqual([])
  })
})

describe("GET /api/indexes/card", () => {
  it("is a 404 for anything that isn't a live index", async () => {
    expect((await get("id=../etc")).status).toBe(404)
    expect((await get("id=hemline")).status).toBe(404)
    expect((await get("")).status).toBe(404)
  })

  it("redirects any other spelling to the canonical url", async () => {
    const response = await get("id=rv-shipments&x=1")
    expect(response.status).toBe(308)
    expect(response.headers.get("location")).toBe("/api/indexes/card?id=rv-shipments")
  })

  it("renders the canonical url as a cached 1200×675 PNG", async () => {
    const response = await get("id=rv-shipments")
    expect(response.status).toBe(200)
    expect(response.headers.get("content-type")).toBe("image/png")
    expect(response.headers.get("cache-control")).toBe(CACHE)
    const bytes = new Uint8Array(await response.arrayBuffer())
    expect([...bytes.slice(0, 8)]).toEqual(PNG_SIGNATURE)
    const view = new DataView(bytes.buffer)
    expect([view.getUint32(16), view.getUint32(20)]).toEqual([1200, 675])
  }, 30000)
})

// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest"
import { copy } from "@/lib/curve/copy"
import { cardContent } from "@/lib/curve/card/content"
import type { Loaded } from "@/lib/curve/load"
import { parseQuery, type QueryParams } from "@/lib/curve/query"
import { SHARE_IDS } from "@/lib/curve/share"
import type { CurveSnapshot } from "@/lib/curve/types"
import { fixtureSnapshot } from "./curve-fixture"

const loadSnapshot = vi.hoisted(() => vi.fn())
vi.mock("@/lib/curve/load", () => ({ loadSnapshot }))

const CACHE = "public, s-maxage=86400, stale-while-revalidate=86400"
const PNG_SIGNATURE = [137, 80, 78, 71, 13, 10, 26, 10]

function loaded(params: QueryParams = {}, snapshot: CurveSnapshot = fixtureSnapshot): Loaded {
  return { snapshot, copy: copy(snapshot), query: parseQuery(params, snapshot.latest, snapshot.days), timeframes: [] }
}

const get = async (qs: string) => {
  const { GET } = await import("@/app/api/curve/card/route")
  return GET(new Request(`https://1tx.dev/api/curve/card?${qs}`))
}

afterEach(() => loadSnapshot.mockReset())

describe("GET /api/curve/card", () => {
  it("renders the long end signal as a cached 1200×675 PNG", async () => {
    loadSnapshot.mockImplementation(async (params: QueryParams) => loaded(params))
    const response = await get("id=long&asof=2026-11-25&vs=3m")
    expect(response.status).toBe(200)
    expect(response.headers.get("content-type")).toBe("image/png")
    expect(response.headers.get("cache-control")).toBe(CACHE)
    const bytes = new Uint8Array(await response.arrayBuffer())
    expect([...bytes.slice(0, 8)]).toEqual(PNG_SIGNATURE)
    const view = new DataView(bytes.buffer)
    expect([view.getUint32(16), view.getUint32(20)]).toEqual([1200, 675])
  })

  it("renders every shareable id", async () => {
    loadSnapshot.mockImplementation(async (params: QueryParams) => loaded(params))
    for (const id of SHARE_IDS) {
      const response = await get(`id=${id}`)
      expect(response.status, id).toBe(200)
      expect(response.headers.get("content-type"), id).toBe("image/png")
      expect((await response.arrayBuffer()).byteLength, id).toBeGreaterThan(1000)
    }
  })

  it("returns 404 with no detail for an unknown or missing id, without loading data", async () => {
    for (const qs of ["id=nope", "", "id=../../etc/passwd", "id=Long"]) {
      const response = await get(qs)
      expect(response.status).toBe(404)
      expect(await response.text()).toBe("")
    }
    expect(loadSnapshot).not.toHaveBeenCalled()
  })

  it("passes only the date and blocks keys on to the loader", async () => {
    loadSnapshot.mockImplementation(async (params: QueryParams) => loaded(params))
    await get("id=blocks&asof=2026-11-20&vs=1y&preset=custom&cut=3&blk=3Y27Y&seg=long&url=http://evil.test")
    expect(loadSnapshot).toHaveBeenCalledWith({ asof: "2026-11-20", vs: "1y", preset: "custom", cut: "3", blk: "3Y27Y" })
  })

  it("returns 503 with one plain line when the data cannot be loaded", async () => {
    loadSnapshot.mockResolvedValue({ error: true })
    const response = await get("id=long")
    expect(response.status).toBe(503)
    expect(response.headers.get("cache-control")).toBe("no-store")
    const text = await response.text()
    expect(text.length).toBeGreaterThan(0)
    expect(text).not.toContain("\n")
  })

  it("returns 404 when the card's headline value is missing", async () => {
    const snapshot = { ...fixtureSnapshot, signals: { ...fixtureSnapshot.signals, front: null } }
    loadSnapshot.mockResolvedValue(loaded({}, snapshot))
    expect((await get("id=front")).status).toBe(404)
  })
})

describe("card content", () => {
  it("fills the long end card from the snapshot and copy", () => {
    const c = cardContent("long", loaded())!
    expect(c).toMatchObject({
      tone: "long",
      title: "Long end signal",
      chip: "Stretched",
      value: "0.89%",
      caption: "10Y term premium",
      read: "The 10Y term premium is 0.89%, higher than 98% of days in the last 10 years. Stretched since 8 Dec 2025.",
      footer: "1tx.dev/curve · 25 Nov 2026 · Source: FRED",
      date: "25 Nov 2026",
    })
    expect(c.visual.kind).toBe("spark")
  })

  it("draws the front end and belly signals from their own numbers", () => {
    expect(cardContent("front", loaded())).toMatchObject({ title: "Front end signal", value: "+74bp", chip: "Stretched", tone: "front" })
    expect(cardContent("belly", loaded())).toMatchObject({ title: "Belly signal", value: "−16bp", chip: "Usual", tone: "belly" })
    expect(cardContent("bills", loaded())).toMatchObject({ title: "Bills vs SOFR", value: "+32bp", chip: "Stretched" })
  })

  it("shows the selected block, 5Y5Y by default", () => {
    expect(cardContent("blocks", loaded())).toMatchObject({ value: "5.05%", caption: "5Y5Y · Years 5 to 10" })
    const picked = cardContent("blocks", loaded({ blk: "2Y3Y" }))!
    expect(picked).toMatchObject({ value: "4.68%", caption: "2Y3Y · Years 2 to 5" })
    expect(picked.visual).toMatchObject({ kind: "chain", selected: "2Y3Y" })
  })

  it("fills the expectations, move and steepener cards", () => {
    expect(cardContent("expect", loaded())).toMatchObject({ value: "~3 hikes", chip: "Hike priced for 9 Dec", read: "About 3 more 25bp hikes over the next 2 years." })
    expect(cardContent("move", loaded())).toMatchObject({ title: "A bear flattener", value: "−23bp", read: "The 2s10s spread narrowed 23bp, to 24bp." })
    expect(cardContent("steepener", loaded())).toMatchObject({ title: "Steepener watch", value: "+6bp", chip: "No warning" })
  })

  it("hides a missing read and has no em dashes anywhere", () => {
    const base = loaded()
    expect(cardContent("long", { ...base, copy: { ...base.copy, longRead: null } })!.read).toBeNull()
    for (const id of SHARE_IDS) {
      const text = JSON.stringify(cardContent(id, base))
      expect(text, id).not.toContain("—")
    }
  })
})

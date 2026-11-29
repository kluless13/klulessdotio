// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest"
import { copy } from "@/lib/curve/copy"
import { cardContent } from "@/lib/curve/card/content"
import type { Loaded } from "@/lib/curve/load"
import { parseQuery, type QueryParams } from "@/lib/curve/query"
import { cardImagePath, parseSkyTone, SHARE_IDS, type SkyTone } from "@/lib/curve/share"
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
const LATEST = fixtureSnapshot.latest
// The canonical url's query, as the share menu builds it.
const canonical = (id: (typeof SHARE_IDS)[number], params: QueryParams = {}, tone: SkyTone = "day") =>
  cardImagePath(id, loaded(params).query, tone).split("?")[1]
const size = (bytes: Uint8Array) => {
  const view = new DataView(bytes.buffer)
  return [view.getUint32(16), view.getUint32(20)]
}

afterEach(() => {
  loadSnapshot.mockReset()
  vi.restoreAllMocks()
})

describe("GET /api/curve/card", () => {
  it("renders the long end signal as a cached 1200×675 PNG", async () => {
    loadSnapshot.mockImplementation(async (params: QueryParams) => loaded(params))
    const response = await get(canonical("long"))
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
      const response = await get(canonical(id))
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

  it("redirects any other spelling of a card's url to the canonical one, so extra params can't bypass the cache", async () => {
    loadSnapshot.mockImplementation(async (params: QueryParams) => loaded(params))
    const target = `/api/curve/card?id=blocks&asof=2026-11-20&vs=1y&preset=custom&cut=3&blk=3Y27Y`
    for (const qs of [
      "id=blocks&asof=2026-11-20&vs=1y&preset=custom&cut=3&blk=3Y27Y&seg=long&url=http://evil.test",
      "id=blocks&asof=2026-11-20&vs=1y&preset=custom&cut=3&blk=3Y27Y&x=123",
      "asof=2026-11-20&id=blocks&vs=1y&preset=custom&cut=3&blk=3Y27Y",
      "id=blocks&asof=2026-11-20&vs=1y&preset=custom&cut=03&blk=3Y27Y",
    ]) {
      const response = await get(qs)
      expect(response.status, qs).toBe(308)
      expect(response.headers.get("location"), qs).toBe(target)
      expect(response.headers.get("content-type"), qs).toBeNull()
    }
    expect(await get(target.split("?")[1])).toHaveProperty("status", 200)
  })

  it("serves every canonical url without a redirect: it parses back to itself", async () => {
    loadSnapshot.mockImplementation(async (params: QueryParams) => loaded(params))
    const views: QueryParams[] = [
      { preset: "custom", cut: "0.1,1.5,7.25", vs: "1y" },
      { preset: "custom", cut: "3", vs: "1y", blk: "3Y27Y" },
      { preset: "yearly", cut: "3", vs: "1y" },
      { asof: "2026-11-20", vs: "1y" },
    ]
    for (const params of views) {
      for (const id of SHARE_IDS) {
        const qs = canonical(id, params)
        const again = cardImagePath(id, loaded(Object.fromEntries(new URLSearchParams(qs))).query)
        expect(again, `${id} ${qs}`).toBe(`/api/curve/card?${qs}`)
        expect((await get(qs)).status, `${id} ${qs}`).toBe(200)
      }
    }
  })

  it("redirects a blocks card's cuts away unless the preset is custom", async () => {
    loadSnapshot.mockImplementation(async (params: QueryParams) => loaded(params))
    const response = await get(`id=blocks&asof=${LATEST}&cut=3,7`)
    expect(response.status).toBe(308)
    expect(response.headers.get("location")).toBe(`/api/curve/card?id=blocks&asof=${LATEST}`)
  })

  it("redirects a long end card with no asof, or junk dates, to the validated day", async () => {
    loadSnapshot.mockImplementation(async (params: QueryParams) => loaded(params))
    for (const qs of ["id=long", "id=long&asof=banana&vs=3m", "id=long&vs=10y&asof=2026-11-25"]) {
      const response = await get(qs)
      expect(response.status, qs).toBe(308)
      expect(response.headers.get("location"), qs).toBe(`/api/curve/card?id=long&asof=${LATEST}`)
    }
  })

  it("returns 503 with one plain line when the data cannot be loaded", async () => {
    loadSnapshot.mockResolvedValue({ error: true })
    const response = await get("id=long")
    expect(response.status).toBe(503)
    expect(response.headers.get("cache-control")).toBe("no-store")
    expect(await response.text()).toBe("Something went wrong on my end. Try again in a minute.")
  })

  it("returns the same 503 line when building the card throws", async () => {
    const broken = { ...fixtureSnapshot, history: undefined } as unknown as CurveSnapshot
    loadSnapshot.mockResolvedValue(loaded({}, broken))
    vi.spyOn(console, "error").mockImplementation(() => {})
    const response = await get(canonical("long"))
    expect(response.status).toBe(503)
    expect(await response.text()).toBe("Something went wrong on my end. Try again in a minute.")
  })

  it("returns the same 503 line when the loader itself throws", async () => {
    loadSnapshot.mockRejectedValue(new Error("boom"))
    vi.spyOn(console, "error").mockImplementation(() => {})
    const response = await get(canonical("long"))
    expect(response.status).toBe(503)
    expect(await response.text()).toBe("Something went wrong on my end. Try again in a minute.")
  })

  it("returns 404 when the card's headline value is missing", async () => {
    const snapshot = { ...fixtureSnapshot, signals: { ...fixtureSnapshot.signals, front: null } }
    loadSnapshot.mockResolvedValue(loaded({}, snapshot))
    expect((await get(canonical("front"))).status).toBe(404)
  })
})

describe("GET /api/curve/card in the night tone", () => {
  it("renders tone=night as a cached 1200×675 PNG that differs from the day one", async () => {
    loadSnapshot.mockImplementation(async (params: QueryParams) => loaded(params))
    const response = await get(canonical("long", {}, "night"))
    expect(canonical("long", {}, "night")).toBe(`id=long&asof=${LATEST}&tone=night`)
    expect(response.status).toBe(200)
    expect(response.headers.get("content-type")).toBe("image/png")
    expect(response.headers.get("cache-control")).toBe(CACHE)
    const night = new Uint8Array(await response.arrayBuffer())
    expect([...night.slice(0, 8)]).toEqual(PNG_SIGNATURE)
    expect(size(night)).toEqual([1200, 675])
    const day = new Uint8Array(await (await get(canonical("long"))).arrayBuffer())
    expect(Buffer.from(night).equals(Buffer.from(day))).toBe(false)
  })

  it("redirects tone=day and any junk tone to the canonical url, which has no tone", async () => {
    loadSnapshot.mockImplementation(async (params: QueryParams) => loaded(params))
    const target = `/api/curve/card?id=long&asof=${LATEST}`
    for (const tone of ["dusk", "day", "NIGHT", "", "night%20", "1", "../sky-day"]) {
      const response = await get(`id=long&asof=${LATEST}&tone=${tone}`)
      expect(response.status, tone).toBe(308)
      expect(response.headers.get("location"), tone).toBe(target)
    }
  })

  it("redirects a night url with its params out of order, or repeated, to the canonical night url", async () => {
    loadSnapshot.mockImplementation(async (params: QueryParams) => loaded(params))
    const target = `/api/curve/card?id=blocks&asof=${LATEST}&preset=custom&cut=3&tone=night`
    for (const qs of [
      `tone=night&id=blocks&asof=${LATEST}&preset=custom&cut=3`,
      `id=blocks&asof=${LATEST}&preset=custom&cut=3&tone=night&tone=day`,
      `id=blocks&preset=custom&cut=3&tone=night`,
    ]) {
      const response = await get(qs)
      expect(response.status, qs).toBe(308)
      expect(response.headers.get("location"), qs).toBe(target)
    }
  })

  it("serves every canonical night url without a redirect: it parses back to itself", async () => {
    loadSnapshot.mockImplementation(async (params: QueryParams) => loaded(params))
    for (const params of [{}, { preset: "custom", cut: "3", vs: "1y", blk: "3Y27Y" }, { asof: "2026-11-20", vs: "1y" }] as QueryParams[]) {
      for (const id of SHARE_IDS) {
        const qs = canonical(id, params, "night")
        const back = new URLSearchParams(qs)
        const again = cardImagePath(id, loaded(Object.fromEntries(back)).query, parseSkyTone(back.get("tone")))
        expect(again, `${id} ${qs}`).toBe(`/api/curve/card?${qs}`)
        expect((await get(qs)).status, `${id} ${qs}`).toBe(200)
      }
    }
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
    expect(cardContent("belly", loaded())).toMatchObject({
      title: "Belly signal",
      value: "−16bp",
      chip: "Usual",
      tone: "belly",
      read: "The 5Y yields 8bp less than the average of the 2Y and 10Y. That's the 52nd percentile of the last 10 years: usual.",
    })
    expect(cardContent("belly", loaded())!.note).toMatch(/· Twice the 5Y minus the 2Y and 10Y$/)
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
    expect(cardContent("move", loaded())).toMatchObject({ title: "A bear flattener", value: "−23bp", read: "The 2s10s spread fell 23bp, to +24bp." })
    expect(cardContent("steepener", loaded())).toMatchObject({ title: "Steepener watch", value: "+6bp", chip: "No warning" })
  })

  it("hides a missing read", () => {
    const base = loaded()
    expect(cardContent("long", { ...base, copy: { ...base.copy, longRead: null } })!.read).toBeNull()
  })

  it("writes ranges in words, with no em or en dashes on any card", () => {
    expect(cardContent("expect", loaded())!.visual).toMatchObject({
      kind: "bars",
      bars: [{ label: "Next" }, { label: "1 to 3M" }, { label: "3 to 6M" }, { label: "6 to 12M" }, { label: "Year 2" }, { label: "Year 3" }],
    })
    for (const params of [{}, { blk: "2Y3Y" }, { preset: "custom", cut: "1.5,7" }, { vs: "1y" }]) {
      for (const id of SHARE_IDS) {
        const text = JSON.stringify(cardContent(id, loaded(params)))
        expect(text, id).not.toMatch(/[—–]/)
      }
    }
  })
})

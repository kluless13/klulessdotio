import { describe, expect, it, vi } from "vitest"
import { decodeLastGood, encodeLastGood, readLastGood, saveLastGood, LAST_GOOD_KEY } from "@/lib/curve/lastGood"
import { SERIES, type Series, type SeriesId } from "@/lib/curve/types"
import { fixtureData } from "./curve-fixture"

const memoryStore = () => {
  const map = new Map<string, string>()
  return {
    map,
    get: vi.fn(async (key: string) => map.get(key) ?? null),
    set: vi.fn(async (key: string, value: string) => {
      map.set(key, value)
      return "OK"
    }),
  }
}

describe("encodeLastGood / decodeLastGood", () => {
  it("round trips every series", () => {
    const back = decodeLastGood(encodeLastGood(fixtureData))
    expect(back).not.toBeNull()
    for (const id of SERIES) expect([...back![id]]).toEqual([...fixtureData[id]])
  })

  it("stays well under a megabyte, the store's request limit", () => {
    expect(encodeLastGood(fixtureData).length).toBeLessThan(500_000)
  })

  it("refuses text that isn't a saved copy", () => {
    expect(decodeLastGood("not a copy")).toBeNull()
    expect(decodeLastGood("")).toBeNull()
  })

  it("refuses a copy without every core yield", () => {
    const partial = { ...fixtureData, DGS10: new Map() as Series } as Record<SeriesId, Series>
    expect(decodeLastGood(encodeLastGood(partial))).toBeNull()
  })

  it("keeps a missing extra series as an empty one", () => {
    const { SOFR: _dropped, ...rest } = fixtureData
    const back = decodeLastGood(encodeLastGood(rest as Record<SeriesId, Series>))
    expect(back?.SOFR.size).toBe(0)
    expect(back?.DGS2.size).toBeGreaterThan(0)
  })
})

describe("saveLastGood / readLastGood", () => {
  it("saves under one key and reads it back", async () => {
    const store = memoryStore()
    await saveLastGood(store, fixtureData)
    expect(store.set).toHaveBeenCalledWith(LAST_GOOD_KEY, expect.any(String))
    expect((await readLastGood(store))?.DGS2.size).toBe(fixtureData.DGS2.size)
  })

  it("reads nothing when nothing was saved", async () => {
    expect(await readLastGood(memoryStore())).toBeNull()
  })

  it("never throws when the store is down", async () => {
    const down = { get: vi.fn(async () => Promise.reject(new Error("down"))), set: vi.fn(async () => Promise.reject(new Error("down"))) }
    const log = vi.spyOn(console, "error").mockImplementation(() => {})
    await expect(saveLastGood(down, fixtureData)).resolves.toBeUndefined()
    await expect(readLastGood(down)).resolves.toBeNull()
    log.mockRestore()
  })
})

import { beforeEach, describe, expect, it, vi } from "vitest"
import { readFileSync } from "node:fs"
import path from "node:path"
import { encodeLastGood, LAST_GOOD_KEY } from "@/lib/curve/lastGood"
import { loadSnapshot, resetSavedDay } from "@/lib/curve/load"
import { fixtureData } from "./curve-fixture"

const root = path.join(process.cwd(), "tests/fixtures/curve")
const fixtureFetcher = vi.fn(async (input: string | URL | Request) => {
  const url = new URL(String(input))
  const id = url.searchParams.get("id")
  if (url.hostname === "www.federalreserve.gov") return new Response(readFileSync(path.join(root, "fomccalendars.html"), "utf8"))
  return new Response(readFileSync(path.join(root, `fred/${id}.csv`), "utf8"))
}) as unknown as typeof fetch
const forbidden = vi.fn(async (input: string | URL | Request) =>
  String(input).includes("federalreserve.gov") ? new Response("") : new Response("no", { status: 404 }),
) as unknown as typeof fetch

const memoryStore = (saved?: string) => {
  const map = new Map<string, string>(saved ? [[LAST_GOOD_KEY, saved]] : [])
  return { get: vi.fn(async (key: string) => map.get(key) ?? null), set: vi.fn(async (key: string, value: string) => void map.set(key, value)) }
}
const now = (work: Promise<unknown>) => void work

beforeEach(() => {
  resetSavedDay()
  vi.spyOn(console, "error").mockImplementation(() => {})
})

describe("loadSnapshot", () => {
  it("saves a good load as the last good copy, once per data day", async () => {
    const store = memoryStore()
    const first = await loadSnapshot({}, { fetcher: fixtureFetcher, store, defer: now })
    expect("error" in first).toBe(false)
    await vi.waitFor(() => expect(store.set).toHaveBeenCalledTimes(1))
    await loadSnapshot({}, { fetcher: fixtureFetcher, store, defer: now })
    expect(store.set).toHaveBeenCalledTimes(1)
  })

  it("shows the last good copy when FRED fails", async () => {
    const store = memoryStore(encodeLastGood(fixtureData))
    const loaded = await loadSnapshot({}, { fetcher: forbidden, store, defer: now })
    expect("error" in loaded).toBe(false)
    if (!("error" in loaded)) expect(loaded.snapshot.latest).toBe("2026-11-25")
    expect(store.set).not.toHaveBeenCalled()
  })

  it("gives up only when FRED fails and there is no copy", async () => {
    expect(await loadSnapshot({}, { fetcher: forbidden, store: memoryStore(), defer: now })).toEqual({ error: true })
    expect(await loadSnapshot({}, { fetcher: forbidden, store: null, defer: now })).toEqual({ error: true })
  })
})

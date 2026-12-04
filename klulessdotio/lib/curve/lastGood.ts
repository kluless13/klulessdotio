import { gunzipSync, gzipSync } from "node:zlib"
import { makeKitRedis } from "@/lib/kit/redis"
import { CORE } from "./fred"
import { SERIES, type Series, type SeriesId } from "./types"

/**
 * The last FRED data that built a good page, kept in Redis so the page can still show something while FRED is down.
 * Stored as one gzipped JSON value: every series as [date, value] pairs, about 150 KB.
 */
export const LAST_GOOD_KEY = "curve:last-good"

export type LastGoodStore = {
  get(key: string): Promise<string | null>
  set(key: string, value: string): Promise<unknown>
}

type Data = Record<SeriesId, Series>

export function encodeLastGood(data: Partial<Data>): string {
  const plain = Object.fromEntries(SERIES.map((id) => [id, [...(data[id] ?? new Map())]]))
  return gzipSync(JSON.stringify(plain)).toString("base64")
}

const isPair = (p: unknown): p is [string, number] =>
  Array.isArray(p) && typeof p[0] === "string" && typeof p[1] === "number" && Number.isFinite(p[1])

function toSeries(raw: unknown): Series {
  return new Map(Array.isArray(raw) ? raw.filter(isPair) : [])
}

/** The saved data, or null when the text isn't a saved copy or lacks a core yield. */
export function decodeLastGood(text: string): Data | null {
  try {
    const plain = JSON.parse(gunzipSync(Buffer.from(text, "base64")).toString("utf8")) as Record<string, unknown>
    const data = Object.fromEntries(SERIES.map((id) => [id, toSeries(plain[id])])) as Data
    return CORE.every((id) => data[id].size > 0) ? data : null
  } catch {
    return null
  }
}

/** Saves a good load. Never throws: a missed save only means an older copy stays. */
export async function saveLastGood(store: LastGoodStore, data: Data): Promise<void> {
  try {
    await store.set(LAST_GOOD_KEY, encodeLastGood(data))
  } catch (error) {
    console.error("Curve last good copy not saved:", error)
  }
}

/** The saved copy, or null when there is none or the store is down. Never throws. */
export async function readLastGood(store: LastGoodStore): Promise<Data | null> {
  try {
    const text = await store.get(LAST_GOOD_KEY)
    return text ? decodeLastGood(text) : null
  } catch (error) {
    console.error("Curve last good copy not read:", error)
    return null
  }
}

/** The site's Redis, read as plain strings, or null where it isn't configured. */
export function lastGoodStore(env: Record<string, string | undefined> = process.env): LastGoodStore | null {
  return makeKitRedis(env)
}

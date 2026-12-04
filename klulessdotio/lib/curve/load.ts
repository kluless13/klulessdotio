import { waitUntil } from "@vercel/functions"
import { copy, type CurveCopy } from "./copy"
import { fixtureDir, fixtureFetch } from "./fixtureFetch"
import { fetchAll } from "./fred"
import { fetchFomcDays } from "./fomc"
import { lastGoodStore, readLastGood, saveLastGood, type LastGoodStore } from "./lastGood"
import { parseQuery, type CurveQuery, type QueryParams } from "./query"
import { buildSnapshot, latestCurveDay } from "./snapshot"
import { timeframes, type Timeframe } from "./timeframes"
import { curveDays } from "./snapshot/context"
import type { CurveSnapshot, Series, SeriesId } from "./types"

export type Loaded = { snapshot: CurveSnapshot; timeframes: Timeframe[]; copy: CurveCopy; query: CurveQuery }

export type LoadDeps = {
  fetcher: typeof fetch
  store: LastGoodStore | null
  /** Keeps the save running after the page is sent. */
  defer: (work: Promise<unknown>) => void
}

function defaultDeps(): LoadDeps {
  // In dev and e2e runs, CURVE_FIXTURE_DIR swaps the network for saved files and skips the store; production always fetches live.
  const dir = fixtureDir()
  return dir ? { fetcher: fixtureFetch(dir), store: null, defer: () => {} } : { fetcher: fetch, store: lastGoodStore(), defer: waitUntil }
}

// The data day this server instance last saved, so a busy day costs one write per instance, not one per visit.
let savedDay: string | null = null

/** For tests: forget the last saved day. */
export function resetSavedDay(): void {
  savedDay = null
}

/** FRED's data, saving each new day as the last good copy; while FRED fails, that copy. Throws only when there is neither. */
async function curveData(deps: LoadDeps): Promise<Record<SeriesId, Series>> {
  try {
    const data = await fetchAll(deps.fetcher)
    const day = latestCurveDay(data)
    if (deps.store && day !== savedDay) {
      savedDay = day
      deps.defer(saveLastGood(deps.store, data))
    }
    return data
  } catch (error) {
    const saved = deps.store ? await readLastGood(deps.store) : null
    if (!saved) throw error
    console.error("Curve: FRED failed, showing the last good copy:", error)
    return saved
  }
}

/** Fetches (cached for a day under the "curve" tag by the fetchers), validates the query and builds the page data. Never throws. */
export async function loadSnapshot(params: QueryParams, deps: LoadDeps = defaultDeps()): Promise<Loaded | { error: true }> {
  try {
    const [data, meetings] = await Promise.all([curveData(deps), fetchFomcDays(deps.fetcher)])
    const query = parseQuery(params, latestCurveDay(data), curveDays(data))
    const snapshot = buildSnapshot(data, meetings, query.asof, query.vs)
    return { snapshot, timeframes: timeframes(data, snapshot.asof), copy: copy(snapshot), query }
  } catch (error) {
    console.error("Curve snapshot failed:", error)
    return { error: true }
  }
}

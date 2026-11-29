import { copy, type CurveCopy } from "./copy"
import { fixtureDir, fixtureFetch } from "./fixtureFetch"
import { fetchAll } from "./fred"
import { fetchFomcDays } from "./fomc"
import { parseQuery, type CurveQuery, type QueryParams } from "./query"
import { buildSnapshot, latestCurveDay } from "./snapshot"
import { timeframes, type Timeframe } from "./timeframes"
import { curveDays } from "./snapshot/context"
import type { CurveSnapshot } from "./types"

export type Loaded = { snapshot: CurveSnapshot; timeframes: Timeframe[]; copy: CurveCopy; query: CurveQuery }

/** Fetches (cached for a day under the "curve" tag by the fetchers), validates the query and builds the page data. Never throws. */
export async function loadSnapshot(params: QueryParams): Promise<Loaded | { error: true }> {
  try {
    // In dev and e2e runs, CURVE_FIXTURE_DIR swaps the network for saved files; production always fetches live.
    const dir = fixtureDir()
    const fetcher = dir ? fixtureFetch(dir) : fetch
    const [data, meetings] = await Promise.all([fetchAll(fetcher), fetchFomcDays(fetcher)])
    const query = parseQuery(params, latestCurveDay(data), curveDays(data))
    const snapshot = buildSnapshot(data, meetings, query.asof, query.vs)
    return { snapshot, timeframes: timeframes(data, snapshot.asof), copy: copy(snapshot), query }
  } catch (error) {
    console.error("Curve snapshot failed:", error)
    return { error: true }
  }
}

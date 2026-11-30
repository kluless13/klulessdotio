import { readFileSync } from "node:fs"
import path from "node:path"
import { copy } from "@/lib/curve/copy"
import { parseFomcCalendar } from "@/lib/curve/fomc"
import { parseFredCsv } from "@/lib/curve/fred"
import { parseQuery, type QueryParams } from "@/lib/curve/query"
import { timeframes } from "@/lib/curve/timeframes"
import { buildSnapshot } from "@/lib/curve/snapshot"
import { SERIES, type CurveSnapshot, type Series, type SeriesId } from "@/lib/curve/types"

const root = path.join(process.cwd(), "tests/fixtures/curve")
export const fixtureData = Object.fromEntries(
  SERIES.map((id) => [id, parseFredCsv(readFileSync(path.join(root, `fred/${id}.csv`), "utf8"))]),
) as Record<SeriesId, Series>
const meetings = parseFomcCalendar(readFileSync(path.join(root, "fomccalendars.html"), "utf8"))

/** The real snapshot for 25 Nov 2026 against 26 Aug, as the page builds it. */
export const fixtureSnapshot: CurveSnapshot = buildSnapshot(fixtureData, meetings, "2026-11-25", "3m")

/** Props for CurveView: the snapshot, its copy and the query parsed from `params`. */
export function viewProps(params: QueryParams = {}, snapshot: CurveSnapshot = fixtureSnapshot) {
  return { snapshot, copy: copy(snapshot), query: parseQuery(params, snapshot.latest, snapshot.days), timeframes: timeframes(fixtureData, snapshot.asof) }
}

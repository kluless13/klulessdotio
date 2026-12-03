import { INDEXES, indexBySlug, type IndexDef, type Panel } from "./catalogue"
import { fixtureDir, fixtureFetch } from "./fixtureFetch"
import { FRED_FROM, fetchFred } from "./fred"
import { headlineTurn, type Headline, type Turn } from "./headline"
import { peakLeads, shareMoves, shareRose, troughLeads, type Lead, type Move } from "./leads"
import { ratio } from "./months"
import { NBER } from "./nber"
import { recessions, type Recession } from "./recessions"
import { fetchRevenue } from "./sec"
import type { Series } from "./types"

export { FAILED_LINE } from "./failed"

export type PanelData = { panel: Panel; series: Series; failed: boolean }
export type Rose = { rose: number; total: number }

export type IndexView = {
  def: IndexDef
  panels: PanelData[]
  recessions: Recession[]
  leads: Lead[] | null
  troughs: Lead[] | null
  rose: Rose | null
  moves: Move[] | null
  headline: Headline
  /** The month the headline counts from, circled on the chart. */
  peak: string | null
  turn: Turn | null
  first: string | null
  last: string | null
}

export type ScoreRow = { slug: string; name: string; leads: Lead[] | null; rose: Rose | null; moves: Move[] | null }

/** Saved fixtures in dev and tests when INDEXES_FIXTURE_DIR is set, the network otherwise. */
function defaultFetcher(): typeof fetch {
  const dir = fixtureDir()
  return dir ? fixtureFetch(dir) : fetch
}

async function fetchPanel(panel: Panel, fetcher: typeof fetch): Promise<Series> {
  const s = panel.source
  if (s.kind === "fred") return fetchFred(s.id, fetcher)
  if (s.kind === "sec") return fetchRevenue(s.cik, fetcher)
  const [num, den] = await Promise.all([fetchFred(s.num, fetcher), fetchFred(s.den, fetcher)])
  return ratio(num, den)
}

const reason = (error: unknown) => (error instanceof Error ? error.message : String(error))

/** The series, or none when its request failed. Failures go to the server log, since the page only shows that a line is missing. */
function settled(r: PromiseSettledResult<Series>, source: string): Series {
  if (r.status === "fulfilled") return r.value
  console.error(`Folk indexes: ${source} failed: ${reason(r.reason)}`)
  return []
}

const sourceName = (s: Panel["source"]) => (s.kind === "fred" ? s.id : s.kind === "sec" ? `SEC CIK ${s.cik}` : `${s.num}/${s.den}`)

/**
 * Recession dates from live USREC, or the bundled NBER dates from `since` when it failed or came back empty.
 * `live` says which: the bundled dates score past recessions but can't rule out one announced after they were saved.
 */
function recessionDates(usrec: PromiseSettledResult<Series>, since: string): { recs: Recession[]; live: boolean } {
  const live = recessions(settled(usrec, "USREC"))
  return live.length > 0 ? { recs: live, live: true } : { recs: NBER.filter((r) => r.start >= since), live: false }
}

function span(panels: PanelData[]): { first: string | null; last: string | null } {
  const loaded = panels.filter((p) => !p.failed)
  if (loaded.length === 0) return { first: null, last: null }
  const firsts = loaded.map((p) => p.series[0].month).sort()
  const lasts = loaded.map((p) => p.series[p.series.length - 1].month).sort()
  return { first: firsts[0], last: lasts[lasts.length - 1] }
}

function scores(def: IndexDef, main: PanelData | undefined, recs: Recession[], haveRecs: boolean) {
  const none = { leads: null, troughs: null, rose: null, moves: null }
  if (!haveRecs || !main || main.failed || def.tier !== "lead") return none
  if (def.leadMode === "share-rose") return { ...none, rose: shareRose(main.series, recs), moves: shareMoves(main.series, recs) }
  const opts = { smooth: !main.panel.quarterly }
  return { ...none, leads: peakLeads(main.series, recs, opts), troughs: troughLeads(main.series, recs, opts) }
}

const EMPTY = { panels: [], recessions: [], leads: null, troughs: null, rose: null, moves: null, headline: null, peak: null, turn: null, first: null, last: null }

/** Everything an index page needs. Null for an unknown slug. Never throws: a source that fails marks its own panel. */
export async function loadIndex(slug: string, fetcher: typeof fetch = defaultFetcher()): Promise<IndexView | null> {
  const def = indexBySlug(slug)
  if (!def) return null
  if (def.panels.length === 0) return { def, ...EMPTY }
  const [usrec, ...results] = await Promise.allSettled([fetchFred("USREC", fetcher), ...def.panels.map((p) => fetchPanel(p, fetcher))])
  const panels = def.panels.map((panel, i): PanelData => {
    const series = settled(results[i], sourceName(panel.source))
    return { panel, series, failed: series.length === 0 }
  })
  const { recs, live } = recessionDates(usrec, FRED_FROM.slice(0, 7))
  const haveRecs = recs.length > 0
  // "With no recession" needs the live dates; the bundled ones would miss a recession announced since.
  const turn = headlineTurn(def, panels, recs, live)
  return {
    def,
    panels,
    recessions: recs,
    ...scores(def, panels[0], recs, haveRecs),
    headline: turn?.headline ?? null,
    peak: turn && def.tier === "lead" ? turn.month : null,
    turn,
    ...span(panels),
  }
}

/** One row per lead index, in catalogue order, for the scoreboard on /indexes. */
export async function loadScoreboard(fetcher: typeof fetch = defaultFetcher()): Promise<ScoreRow[]> {
  const lead = INDEXES.filter((def) => def.tier === "lead")
  const views = await Promise.all(lead.map((def) => loadIndex(def.slug, fetcher)))
  return lead.map((def, i) => ({ slug: def.slug, name: def.name, leads: views[i]?.leads ?? null, rose: views[i]?.rose ?? null, moves: views[i]?.moves ?? null }))
}

// USREC on FRED starts in December 1854.
const USREC_START = "1854-12-01"

/** Every NBER recession, for charts with no live series of their own, like the skyscrapers. The bundled dates when FRED is down. */
export async function loadRecessions(fetcher: typeof fetch = defaultFetcher()): Promise<Recession[]> {
  const [usrec] = await Promise.allSettled([fetchFred("USREC", fetcher, USREC_START)])
  return recessionDates(usrec, "0000-01").recs
}

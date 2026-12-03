import { skyQuery, type CardSky } from "@/lib/curve/card/sky"
import type { CardContent } from "@/lib/curve/card/types"
import { INDEXES, type PanelSource } from "./catalogue"
import { monthLabel } from "./headline"
import { leadSummary } from "./leads"
import type { IndexView } from "./load"
import { addMonths } from "./months"
import { fmtDay } from "./view"

export const CARD_FOOTER = "1tx.dev/indexes"
export const FALSE_ALARM = "False alarm, so far"
const SPARK_MONTHS = 240
const ALARM_AT = -20
const NO_RECESSION = ", with no recession"

/** Indexes whose page has a live headline to share: the lead indexes counted from a peak. */
export const CARD_SLUGS: readonly string[] = INDEXES.filter((def) => def.tier === "lead" && def.leadMode === "peak").map((def) => def.slug)

export const isCardSlug = (id: string | null): id is string => id !== null && CARD_SLUGS.includes(id)

/** The one url for a card under a sky: the id, then the sky's hour and weather when they aren't noon and clear. */
export const cardPath = (slug: string, sky: CardSky) => `/api/indexes/card?id=${slug}${skyQuery(sky)}`

function sourceIds(sources: readonly PanelSource[]): string {
  const fred = sources.flatMap((s) => (s.kind === "fred" ? [s.id] : s.kind === "share" ? [s.num, s.den] : []))
  const parts = [...(fred.length > 0 ? [`FRED ${fred.join(", ")}`] : []), ...(sources.some((s) => s.kind === "sec") ? ["SEC filings"] : [])]
  return parts.join(" · ")
}

/** The share PNG's content for an index page. Null when there's no live headline: story and static indexes, or a failed source. */
export function indexCard(view: IndexView, today: string): CardContent | null {
  const { def, panels, headline, turn, leads, first } = view
  const main = panels[0]
  if (!isCardSlug(def.slug) || !headline || !main || main.failed || main.series.length < 2) return null
  const last = main.series[main.series.length - 1].month
  const from = addMonths(last, -(SPARK_MONTHS - 1))
  const recent = main.series.filter((p) => p.month >= from)
  const alarm = headline.noRecession && turn !== null && turn.change <= ALARM_AT
  const loaded = panels.filter((p) => !p.failed).map((p) => p.panel.source)
  return {
    tone: "front",
    title: def.name,
    chip: alarm ? FALSE_ALARM : null,
    value: headline.value,
    caption: headline.caption.replace(NO_RECESSION, ""),
    read: leads && first ? leadSummary(leads, first) : def.hook,
    date: fmtDay(new Date(`${today}T12:00:00Z`)),
    footer: CARD_FOOTER,
    note: `${monthLabel(recent[0].month)} to ${monthLabel(last)} · ${sourceIds(loaded)} · lead times are our calculation`,
    visual: { kind: "spark", values: recent.map((p) => p.value) },
  }
}

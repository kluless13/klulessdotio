import { notFound } from "next/navigation"
import { ChartCard } from "@/components/indexes/ChartCard"
import { IndexHeader } from "@/components/indexes/IndexHeader"
import { LeadTiles } from "@/components/indexes/LeadTiles"
import { PageHead } from "@/components/indexes/PageHead"
import { ShareButton } from "@/components/indexes/ShareButton"
import { SideList } from "@/components/indexes/SideList"
import { Slide } from "@/components/indexes/Slide"
import { Sources } from "@/components/indexes/Sources"
import { StaticVisual } from "@/components/indexes/StaticVisual"
import { StoryCard } from "@/components/indexes/StoryCard"
import { Timeline } from "@/components/indexes/Timeline"
import { ToneShell } from "@/components/ToneShell"
import { isCardSlug } from "@/lib/indexes/card"
import { INDEXES, indexBySlug } from "@/lib/indexes/catalogue"
import { FAILED_LINE, loadIndex, loadRecessions, loadScoreboard, type IndexView } from "@/lib/indexes/load"
import type { Recession } from "@/lib/indexes/recessions"
import { listNotes } from "@/lib/indexes/view"
import { pageMetadata } from "@/lib/writing/seo"

// Room for a slow FRED or SEC: each source gets a few bounded tries before the page gives up.
export const maxDuration = 30
// Rebuild hourly from the day-long data cache, so a render with a failed source doesn't stick for a day.
export const revalidate = 3600
export const dynamicParams = false

type Params = { params: { slug: string } }

export function generateStaticParams() {
  return INDEXES.filter((def) => def.slug !== "sahm").map((def) => ({ slug: def.slug }))
}

export function generateMetadata({ params }: Params) {
  const def = indexBySlug(params.slug)
  if (!def) return {}
  return pageMetadata(`/indexes/${def.slug}`, `${def.name} index`, def.hook)
}

const EVENTS_LABEL = "What happened along the way, as reported."

/** The live chart, a plain line when the source is down, or the drawn visual for an index with no series. */
function Chart({ view, towerRecessions }: { view: IndexView; towerRecessions: Recession[] }) {
  const { def, panels, recessions, first, last, peak } = view
  if (def.panels.length === 0) return <StaticVisual def={def} recessions={towerRecessions} />
  if (!first || !last) return <p className="ix-chart-empty">{FAILED_LINE}</p>
  return <ChartCard slug={def.slug} label={panels[0]?.panel.label ?? def.name} panels={panels} recessions={recessions} first={first} last={last} peak={peak} note={def.chartNote} actions={isCardSlug(def.slug) && view.headline ? <ShareButton slug={def.slug} /> : undefined} />
}

export default async function IndexPage({ params }: Params) {
  const [view, sahm, rows, towerRecessions] = await Promise.all([
    loadIndex(params.slug),
    loadIndex("sahm"),
    loadScoreboard(),
    params.slug === "skyscrapers" ? loadRecessions() : Promise.resolve([]),
  ])
  if (!view || view.def.slug === "sahm") notFound()
  const { def } = view
  const eventsBelow = def.panels.length > 0 && def.timeline ? def.timeline : null
  return (
    <ToneShell className="indexes">
      <main className="ix-main">
        {/* Story indexes have no series of their own, so they show the yardstick's latest month. */}
        <PageHead latest={view.last ?? sahm?.last ?? null} />
        <div className="ix-layout">
          <SideList current={def.slug} notes={listNotes(rows, sahm?.headline ?? null)} />
          <Slide id={def.slug}>
            <section className="ix-card ix-chart-card" aria-label={`${def.name} index`}>
              <IndexHeader def={def} headline={view.headline} />
              <Chart view={view} towerRecessions={towerRecessions} />
            </section>
            {def.tier === "lead" ? <LeadTiles view={view} /> : null}
            {eventsBelow ? (
              <section className="ix-card" aria-label={`${def.name} index timeline`}>
                <Timeline events={eventsBelow} label={EVENTS_LABEL} />
              </section>
            ) : null}
            <StoryCard def={def} />
            <Sources def={def} />
          </Slide>
        </div>
      </main>
    </ToneShell>
  )
}

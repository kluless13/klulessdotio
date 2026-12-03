import { notFound } from "next/navigation"
import { ChartCard } from "@/components/indexes/ChartCard"
import { IndexHeader } from "@/components/indexes/IndexHeader"
import { LeadTiles } from "@/components/indexes/LeadTiles"
import { PageHead } from "@/components/indexes/PageHead"
import { SideList } from "@/components/indexes/SideList"
import { Slide } from "@/components/indexes/Slide"
import { Sources } from "@/components/indexes/Sources"
import { StoryCard } from "@/components/indexes/StoryCard"
import { ToneShell } from "@/components/ToneShell"
import { INDEXES, indexBySlug } from "@/lib/indexes/catalogue"
import { FAILED_LINE, loadIndex, loadScoreboard, type IndexView } from "@/lib/indexes/load"
import { listNotes } from "@/lib/indexes/view"
import { pageMetadata } from "@/lib/writing/seo"

// Room for a slow FRED or SEC: each source gets a few bounded tries before the page gives up.
export const maxDuration = 30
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

/** The chart, or a plain line when the source is down. Indexes with no live series draw their own visual (Task 7). */
function Chart({ view }: { view: IndexView }) {
  const { def, panels, recessions, first, last, peak } = view
  if (def.panels.length === 0) return null
  if (!first || !last) return <p className="ix-chart-empty">{FAILED_LINE}</p>
  return <ChartCard slug={def.slug} label={panels[0]?.panel.label ?? def.name} panels={panels} recessions={recessions} first={first} last={last} peak={peak} note={def.chartNote} />
}

export default async function IndexPage({ params }: Params) {
  const [view, sahm, rows] = await Promise.all([loadIndex(params.slug), loadIndex("sahm"), loadScoreboard()])
  if (!view || view.def.slug === "sahm") notFound()
  const { def } = view
  return (
    <ToneShell className="indexes">
      <main className="ix-main">
        <PageHead />
        <div className="ix-layout">
          <SideList current={def.slug} notes={listNotes(rows, sahm?.headline ?? null)} />
          <Slide id={def.slug}>
            <section className="ix-card ix-chart-card" aria-label={`${def.name} index`}>
              <IndexHeader def={def} headline={view.headline} />
              <Chart view={view} />
            </section>
            {def.tier === "lead" ? <LeadTiles view={view} /> : null}
            <StoryCard def={def} />
            <Sources def={def} />
          </Slide>
        </div>
      </main>
    </ToneShell>
  )
}

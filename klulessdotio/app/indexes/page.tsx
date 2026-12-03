import { notFound } from "next/navigation"
import { IndexChart } from "@/components/indexes/IndexChart"
import { PageHead } from "@/components/indexes/PageHead"
import { Scoreboard } from "@/components/indexes/Scoreboard"
import { SideList } from "@/components/indexes/SideList"
import { Slide } from "@/components/indexes/Slide"
import { Sources } from "@/components/indexes/Sources"
import { ToneShell } from "@/components/ToneShell"
import { monthLabel } from "@/lib/indexes/headline"
import { FAILED_LINE, loadIndex, loadScoreboard } from "@/lib/indexes/load"
import { listNotes } from "@/lib/indexes/view"
import { pageMetadata } from "@/lib/writing/seo"

// Room for a slow FRED: each series gets a few bounded tries before the page gives up.
export const maxDuration = 30
// Rebuild hourly from the day-long data cache, so a render with a failed source doesn't stick for a day.
export const revalidate = 3600

const SAHM_FROM = "1972-01"
const TRIGGER = 0.5

export const metadata = pageMetadata(
  "/indexes",
  "Folk indexes",
  "Lipstick, cardboard boxes, Super Bowls. The odd things people swear can call a recession, checked against real data.",
)

export default async function IndexesPage() {
  const [sahm, rows] = await Promise.all([loadIndex("sahm"), loadScoreboard()])
  if (!sahm) notFound()
  const { def, headline, first, last } = sahm
  const from = first && first > SAHM_FROM ? first : SAHM_FROM
  return (
    <ToneShell className="indexes">
      <main className="ix-main">
        <PageHead latest={last} />
        <div className="ix-layout">
          <SideList current="sahm" notes={listNotes(rows, headline)} />
          <Slide id="sahm">
            <section className="ix-card ix-chart-card" aria-labelledby="ix-sahm-title">
              <div className="ix-head">
                <div className="ix-head-text">
                  <span className="ix-eyebrow">Start with the real one</span>
                  <h2 id="ix-sahm-title">{def.name}</h2>
                  <p className="ix-hook">{def.measures}</p>
                </div>
                {headline && last ? (
                  <div className="ix-head-figure">
                    <span className="ix-head-value curve-num">{headline.value}</span>
                    <span className="ix-head-caption">{`${monthLabel(last)}. It fires at 0.50.`}</span>
                  </div>
                ) : null}
              </div>
              {first && last ? (
                <IndexChart panels={sahm.panels} recessions={sahm.recessions} range={{ preset: "all", from, to: last }} label={def.name} threshold={TRIGGER} />
              ) : (
                <p className="ix-chart-empty">{FAILED_LINE}</p>
              )}
              <p className="ix-chart-note">{def.chartNote}</p>
            </section>
            <Scoreboard rows={rows} />
            <Sources def={def} />
          </Slide>
        </div>
      </main>
    </ToneShell>
  )
}

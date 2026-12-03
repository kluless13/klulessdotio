"use client"

import { Num } from "@/components/curve/Num"
import { monthLabel } from "@/lib/indexes/headline"
import { leadSummary, troughSummary, type Lead } from "@/lib/indexes/leads"
import type { IndexView } from "@/lib/indexes/load"
import { OurCalc } from "./OurCalc"

const WINDOW = 24

const capital = (s: string) => s[0].toUpperCase() + s.slice(1)
const lowerFirst = (s: string) => s[0].toLowerCase() + s.slice(1)

function Tile({ lead, first }: { lead: Lead; first: string }) {
  if (lead.result === "lead" && lead.months !== null) {
    return (
      <li className="ix-tile">
        <span className="ix-tile-year">{lead.recession.label}</span>
        <span className="ix-tile-value">
          <span className="ix-tile-num">
            <Num value={lead.months} format="plain" decimals={0} />
          </span>
          <span>{lead.months === 1 ? "month" : "months"}</span>
        </span>
        <span className="ix-tile-bar" aria-hidden="true">
          <span style={{ width: `${Math.min(100, (lead.months / WINDOW) * 100)}%` }} />
        </span>
      </li>
    )
  }
  const none = lead.result === "no clear peak"
  return (
    <li className="ix-tile ix-tile-muted">
      <span className="ix-tile-year">{lead.recession.label}</span>
      <span className="ix-tile-none">{none ? "No clear peak" : "No data yet"}</span>
      <span className="ix-tile-why">{none ? "no 3% fall from a clear high" : `data starts in ${first.slice(0, 4)}`}</span>
    </li>
  )
}

/** "How early it called it": our count per recession, the trough line, the published view, and the false alarm if there is one. */
export function LeadTiles({ view }: { view: IndexView }) {
  const { leads, troughs, rose, turn, first, def } = view
  const label = view.panels[0]?.panel.label ?? def.name
  const alarm = turn && turn.headline.noRecession && turn.change < 0 ? turn : null
  return (
    <section className="ix-card ix-leads" aria-labelledby="ix-leads-title">
      <div className="ix-leads-head">
        <div>
          <h2 id="ix-leads-title">How early it called it</h2>
          {rose ? (
            <p>{`The share rose during ${rose.rose} of ${rose.total} recessions since ${first?.slice(0, 4) ?? "its data starts"}.`}</p>
          ) : leads && first ? (
            <p>{`${capital(label)} ${lowerFirst(leadSummary(leads, first))}`}</p>
          ) : (
            <p>The recession dates didn&apos;t load, so we can&apos;t count this one right now.</p>
          )}
        </div>
        {leads || rose ? <OurCalc share={Boolean(rose)} /> : null}
      </div>
      {leads && first ? (
        <ol className="ix-tiles">
          {leads.map((l) => (
            <Tile key={l.recession.start} lead={l} first={first} />
          ))}
        </ol>
      ) : null}
      {troughs && first ? <p className="ix-leads-trough">{troughSummary(troughs, first)}</p> : null}
      <p className="ix-leads-theirs">
        <span>What others found: </span>
        {def.early}
      </p>
      {alarm ? (
        <p className="ix-alarm">
          <span className="ix-alarm-dot" aria-hidden="true" />
          <span>
            <strong>Now: a false alarm, so far.</strong>{" "}
            {`${capital(alarm.label)}: down ${Math.abs(alarm.change)}% since ${monthLabel(alarm.month)}, and no recession has followed.`}
          </span>
        </p>
      ) : null}
    </section>
  )
}

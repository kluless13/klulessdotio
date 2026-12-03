import Link from "next/link"
import type { Lead, Move } from "@/lib/indexes/leads"
import type { ScoreRow } from "@/lib/indexes/load"
import { leadRange, scoreYears } from "@/lib/indexes/view"
import { OurCalc } from "./OurCalc"

type Mark = "hit" | "miss" | "none"

const fromLead = (l: Lead | undefined): Mark => (!l || l.result === "no data" ? "none" : l.result === "lead" ? "hit" : "miss")
const fromMove = (m: Move | undefined): Mark => (!m || m.result === "no data" ? "none" : m.result === "rose" ? "hit" : "miss")
const MARK_TEXT: Record<Mark, string> = { hit: "peaked first", miss: "no clear peak", none: "no data" }

function marks(row: ScoreRow, years: readonly string[]): Mark[] {
  if (row.moves) return years.map((y) => fromMove(row.moves?.find((m) => m.recession.label === y)))
  return years.map((y) => fromLead(row.leads?.find((l) => l.recession.label === y)))
}

function early(row: ScoreRow): string {
  if (row.rose) return `rose in ${row.rose.rose} of ${row.rose.total}`
  if (!row.leads) return "not available"
  return leadRange(row.leads) ?? "no clear peaks"
}

/** Recessions each lead index saw coming, out of the ones it has data for. */
export function Scoreboard({ rows }: { rows: readonly ScoreRow[] }) {
  const years = scoreYears(rows)
  return (
    <section className="ix-card ix-score" aria-labelledby="ix-score-title">
      <div className="ix-leads-head">
        <div>
          <h2 id="ix-score-title">The scoreboard</h2>
          <p>Recessions each index saw coming, out of the ones it has data for.</p>
        </div>
        <OurCalc />
      </div>
      <div className="ix-score-scroll">
        <table>
          <thead>
            <tr>
              <th scope="col">Index</th>
              {years.map((y) => (
                <th key={y} scope="col" className="curve-num">
                  {y}
                </th>
              ))}
              <th scope="col">How early</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.slug}>
                <th scope="row">
                  <Link href={`/indexes/${row.slug}`}>{row.name}</Link>
                </th>
                {marks(row, years).map((m, i) => (
                  <td key={years[i]} className="ix-pip-cell">
                    <span className={`ix-pip ix-pip-${m}`} role="img" aria-label={`${years[i]}:${row.moves ? (m === "hit" ? "share rose" : m === "miss" ? "share fell" : "no data") : MARK_TEXT[m]}`} />
                  </td>
                ))}
                <td className="ix-score-early curve-num">{early(row)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="ix-score-key">
        <li>
          <span className="ix-pip ix-pip-hit" aria-hidden="true" />
          peaked first
        </li>
        <li>
          <span className="ix-pip ix-pip-miss" aria-hidden="true" />
          no clear peak
        </li>
        <li>
          <span className="ix-pip ix-pip-none" aria-hidden="true" />
          no data
        </li>
        <li>lipstick: a filled dot means its share of spending rose</li>
      </ul>
    </section>
  )
}

import { fmtFullDay } from "@/lib/curve/copy/format"
import { METHOD_NOTES, SERIES_NAMES } from "@/lib/curve/moveView"
import { SERIES } from "@/lib/curve/types"

type Props = { latest: string; billsNote: string | null }

const FRED = "https://fred.stlouisfed.org"
const FED_CALENDAR = "https://www.federalreserve.gov/monetarypolicy/fomccalendars.htm"
// The note the bills span line joins.
const PERCENTILES = "Percentiles"

/** The data series, how the numbers are made and where they come from. Not shareable. */
export function MethodFooter({ latest, billsNote }: Props) {
  return (
    <section className="curve-card curve-method" aria-label="Method">
      <h2>Method</h2>
      <p className="curve-method-fresh">Data as of {fmtFullDay(latest)}</p>
      <div className="curve-method-body">
        <dl className="curve-method-notes">
          {METHOD_NOTES.map((n) => (
            <div key={n.title}>
              <dt>{n.title}</dt>
              <dd>{n.title === PERCENTILES && billsNote ? `${n.text} ${billsNote}` : n.text}</dd>
            </div>
          ))}
        </dl>
        <ul className="curve-method-series" aria-label="Data series">
          {SERIES.map((id) => (
            <li key={id}>
              <a className="curve-num" href={`${FRED}/series/${id}`} target="_blank" rel="noopener noreferrer">{id}</a>
              <span>{SERIES_NAMES[id]}</span>
            </li>
          ))}
        </ul>
      </div>
      <p>
        Sources: <a href={FRED} target="_blank" rel="noopener noreferrer">FRED</a> and the{" "}
        <a href={FED_CALENDAR} target="_blank" rel="noopener noreferrer">Fed calendar</a>. Educational, not trading advice.
      </p>
    </section>
  )
}

import { SOURCES } from "@/lib/bitcoin/copy"
import { shortDate } from "@/lib/bitcoin/format"

/** Every source with its date, styled like the Sources list on /indexes. */
export function Sources() {
  return (
    <section className="bq-sources" id="sources" aria-labelledby="bq-sources-title">
      <h2 id="bq-sources-title">Sources</h2>
      <ul>
        {SOURCES.map((s) => (
          <li key={s.id}>
            {`${s.who}, `}
            <a href={s.url} target="_blank" rel="noopener noreferrer">
              {s.title}
            </a>
            {`, ${shortDate(s.date)}`}
          </li>
        ))}
      </ul>
    </section>
  )
}

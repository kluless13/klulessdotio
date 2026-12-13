import { NEWS, SOURCES } from "@/lib/bitcoin/copy"
import { shortDate } from "@/lib/bitcoin/format"

/** The dated December 2026 box. Its words live in lib/bitcoin/copy.ts, so it's easy to update or remove. */
export function NewsBox() {
  const sources = NEWS.sourceIds.map((id) => SOURCES.find((s) => s.id === id)!)
  return (
    <section className="bq-news" id="december-2026" aria-labelledby="bq-news-title">
      <h2 id="bq-news-title">{NEWS.title}</h2>
      <div className="bq-news-body">
        {NEWS.paragraphs.map((text) => (
          <p key={text.slice(0, 24)}>{text}</p>
        ))}
        <p>
          <strong>What it means:</strong> {NEWS.means}
        </p>
        <p className="bq-small">
          {sources.map((s, i) => (
            <span key={s.id}>
              <a href={s.url} target="_blank" rel="noopener noreferrer">
                {s.short ?? s.who}
              </a>
              {`, ${shortDate(s.date).replace(/ \d{4}$/, "")}`}
              {i < sources.length - 1 ? " · " : ". "}
            </span>
          ))}
          {`Updated ${shortDate(NEWS.updated)}.`}
        </p>
      </div>
    </section>
  )
}

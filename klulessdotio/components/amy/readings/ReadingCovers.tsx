import { COVERS_NOTE, getReadingPage } from "../data/reading-pages"
import type { Reading } from "../data/readings"

/** "What Amy reads in your chart": three cards tinted with the reading's own colour. */
export function ReadingCovers({ reading }: { reading: Reading }) {
  const { covers } = getReadingPage(reading.id)
  return (
    <section className="amy-wrap rd-section rd-covers" data-page={reading.id} aria-labelledby="what-amy-reads">
      <h2 id="what-amy-reads" className="rd-h2">
        What Amy reads in your chart
      </h2>
      <ul className="rd-covers-list">
        {covers.map((item) => (
          <li key={item.title} className="rd-cover">
            <h3>{item.title}</h3>
            <p>{item.body}</p>
          </li>
        ))}
      </ul>
      <p className="rd-covers-note">{COVERS_NOTE}</p>
    </section>
  )
}

import Link from "next/link"
import { ReadingTicket } from "../cards/ReadingTicket"
import { READINGS, type Reading } from "../data/readings"
import { BASE } from "../data/site"

/** The four other readings as small tickets, with a link back to all of them. */
export function OtherReadings({ current }: { current: Reading }) {
  const others = READINGS.filter((r) => r.id !== current.id)
  return (
    <section className="amy-wrap rd-section" aria-labelledby="other-readings">
      <div className="rd-head">
        <h2 id="other-readings" className="rd-h2">
          Other readings
        </h2>
        <Link href={`${BASE}/readings`} className="rd-more">
          All readings →
        </Link>
      </div>
      <ul className="rd-row">
        {others.map((reading) => (
          <li key={reading.id}>
            <ReadingTicket reading={reading} variant="compact" />
          </li>
        ))}
      </ul>
    </section>
  )
}

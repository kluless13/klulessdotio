import type { ReactNode } from "react"
import "@/app/amy/styles/guides-list.css"
import { ReadingRow } from "../cards/ReadingRow"
import { findReading, type Reading, type ReadingId } from "../data/readings"

type ReadingListProps = {
  id: string
  title: string
  children: ReactNode
  readings: readonly ReadingId[]
}

/** A heading and short note on the left, reading rows on the right ("Go deeper with a reading", "Work with Amy"). */
export function ReadingList({ id, title, children, readings }: ReadingListProps) {
  const rows = readings.map(findReading).filter((r): r is Reading => Boolean(r))
  return (
    <section className="amy-wrap reading-list" aria-labelledby={id}>
      <div className="reading-list-head">
        <h2 id={id} className="reading-list-title">
          {title}
        </h2>
        <p className="reading-list-note">{children}</p>
      </div>
      <ul className="reading-list-rows">
        {rows.map((reading) => (
          <li key={reading.id}>
            <ReadingRow reading={reading} />
          </li>
        ))}
      </ul>
    </section>
  )
}

import { monthLabel } from "@/lib/indexes/headline"
import type { TimelineEvent } from "@/lib/indexes/catalogue"

const when = (date: string) => (date.length === 4 ? date : monthLabel(date))

/** Dated, sourced events down a rule. The hemline's only visual; under the chart for the others. */
export function Timeline({ events, label }: { events: readonly TimelineEvent[]; label: string }) {
  return (
    <div className="ix-timeline">
      <p className="ix-timeline-label">{label}</p>
      <ol>
        {events.map((e) => (
          <li key={`${e.date}-${e.title}`} className="ix-event">
            <span className="ix-event-date curve-num">{when(e.date)}</span>
            <div className="ix-event-body">
              <h3>{e.title}</h3>
              <p>{e.text}</p>
              <a href={e.source.url} target="_blank" rel="noopener noreferrer">
                {e.source.label}
              </a>
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}

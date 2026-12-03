import { monthLabel } from "@/lib/indexes/headline"
import { STORMS } from "@/lib/indexes/content"

type Storm = (typeof STORMS)[number]

const LEVELS = [
  { level: "green", name: "Green", text: "full menu, so power and water work" },
  { level: "yellow", name: "Yellow", text: "limited menu, likely on a generator" },
  { level: "red", name: "Red", text: "closed, and the damage is serious" },
] as const

const levelName = (level: Storm["level"]) => LEVELS.find((l) => l.level === level)?.name ?? null

/** The three colours, then the storms where the index made the news. */
export function StormList({ storms }: { storms: readonly Storm[] }) {
  return (
    <div className="ix-storms">
      <ul className="ix-storm-key">
        {LEVELS.map((l) => (
          <li key={l.level}>
            <span className={`ix-level ix-level-${l.level}`} aria-hidden="true" />
            <strong>{l.name}</strong> {l.text}
          </li>
        ))}
      </ul>
      <ol className="ix-storm-list">
        {storms.map((s) => (
          <li key={`${s.date}-${s.storm}`} className="ix-storm">
            <span className="ix-event-date curve-num">{monthLabel(s.date)}</span>
            <div className="ix-event-body">
              <h3>
                {s.storm}
                {s.level ? (
                  <span className={`ix-storm-level ix-level-${s.level}`}>
                    <span className={`ix-level ix-level-${s.level}`} aria-hidden="true" />
                    {levelName(s.level)}
                  </span>
                ) : null}
              </h3>
              <p>{s.text}</p>
              <a href={s.source.url} target="_blank" rel="noopener noreferrer">
                {s.source.label}
              </a>
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}

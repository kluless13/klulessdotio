import { monthLabel } from "@/lib/indexes/headline"
import { INDEX_COUNT, LIVE_COUNT } from "@/lib/indexes/view"

/** Title, one-line pitch, and the counts on the right. `latest` is the month of the newest reading shown, left out when nothing loaded. */
export function PageHead({ latest }: { latest: string | null }) {
  const stats = [
    { value: String(INDEX_COUNT), label: "folk indexes" },
    { value: String(LIVE_COUNT), label: "with live data" },
    ...(latest ? [{ value: monthLabel(latest), label: "latest data" }] : []),
  ]
  return (
    <header className="ix-page-head">
      <div>
        <h1>Folk indexes</h1>
        <p>Lipstick, cardboard boxes, Super Bowls. The odd things people swear can call a recession, checked against real data.</p>
      </div>
      <div className="ix-stats">
        {stats.map((s) => (
          <div key={s.label}>
            <strong className="curve-num">{s.value}</strong>
            <span>{s.label}</span>
          </div>
        ))}
      </div>
    </header>
  )
}

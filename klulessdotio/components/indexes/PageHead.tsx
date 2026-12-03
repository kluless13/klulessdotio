import { fmtDay, INDEX_COUNT, LIVE_COUNT } from "@/lib/indexes/view"

/** Title, one-line pitch, and the counts on the right. The date is when this cached page was last built. */
export function PageHead() {
  const stats = [
    { value: String(INDEX_COUNT), label: "folk indexes" },
    { value: String(LIVE_COUNT), label: "with live data" },
    { value: fmtDay(new Date()), label: "last refreshed" },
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

import type { Idea } from "@/lib/curve/belly/ideas"

type PillsProps = { ideas: readonly Idea[]; selected: string; onPick: (id: string) => void }

/** Today and each past example as pills. One is pressed at a time. */
export function IdeaPills({ ideas, selected, onPick }: PillsProps) {
  return (
    <div className="curve-idea-pills" role="group" aria-label="Trade ideas">
      {ideas.map((idea) => (
        <button key={idea.id} type="button" className="curve-idea-pill" aria-pressed={idea.id === selected} onClick={() => onPick(idea.id)}>
          {idea.pill}
        </button>
      ))}
    </div>
  )
}

/** What the fly saw, the trade it suggests, and for a past case how it went. */
export function IdeaPanel({ idea }: { idea: Idea }) {
  return (
    <div className="curve-idea" aria-live="polite">
      <p className="curve-idea-saw">{idea.saw}</p>
      {idea.trade ? <p className="curve-idea-trade">{idea.trade}</p> : null}
      {idea.outcome ? (
        <p className="curve-idea-outcome">
          {idea.outcome.text} <strong>{idea.outcome.verdict}</strong>
        </p>
      ) : null}
      <p className="curve-idea-caveat">Educational. Ignores carry, roll and position sizing.</p>
    </div>
  )
}

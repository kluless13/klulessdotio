import { placeLabels, type ChartNote } from "@/lib/curve/front/annotations"

type Props = { notes: readonly ChartNote[]; x: (day: string) => number; top: number; bottom: number; left: number; right: number }

const ROW_H = 16

/** A dashed line at each note's day with its label stacked beside it. Labels that don't fit are dropped; the line stays. The row lets a phone keep only the first. */
export function NoteMarks({ notes, x, top, bottom, left, right }: Props) {
  const xs = notes.map((n) => x(n.day))
  const placed = placeLabels(notes.map((n, i) => ({ x: xs[i], text: n.text })), right, undefined, left)
  return (
    <g className="curve-mark" aria-hidden="true">
      {notes.map((n, i) => {
        const p = placed[i]
        return (
          <g key={`${n.kind}-${n.day}`}>
            <line className="curve-mark-line" x1={xs[i]} x2={xs[i]} y1={top} y2={bottom} />
            {p ? (
              <text className="curve-mark-text" data-row={p.row} x={xs[i] + (p.anchor === "start" ? 6 : -6)} y={top + 12 + p.row * ROW_H} textAnchor={p.anchor}>
                {n.text}
              </text>
            ) : null}
          </g>
        )
      })}
    </g>
  )
}

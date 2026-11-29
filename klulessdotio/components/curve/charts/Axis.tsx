export type Tick = { pos: number; label: string }

type Props = {
  orientation: "x" | "y"
  ticks: readonly Tick[]
  /** How far the gridlines run: up from an x axis, right from a y axis. */
  length: number
}

/** Gridlines and labels. An x axis sits at the baseline, a y axis at the left edge. */
export function Axis({ orientation, ticks, length }: Props) {
  return (
    <g className="curve-axis" aria-hidden="true">
      {ticks.map(({ pos, label }, i) =>
        orientation === "y" ? (
          <g key={`${pos}-${i}`}>
            <line className="curve-grid" x1={0} x2={length} y1={pos} y2={pos} />
            <text className="curve-axis-text" x={-8} y={pos} textAnchor="end" dominantBaseline="middle">
              {label}
            </text>
          </g>
        ) : (
          <g key={`${pos}-${i}`}>
            <line className="curve-grid" x1={pos} x2={pos} y1={0} y2={-length} />
            <text className="curve-axis-text" x={pos} y={18} textAnchor="middle">
              {label}
            </text>
          </g>
        ),
      )}
    </g>
  )
}

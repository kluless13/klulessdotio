import type { ReactNode } from "react"
import type { Tick } from "../charts/Axis"

type HeadProps = { eyebrow: string; title: string; sub: string | null; tone?: "front" | "belly" | "long"; children?: ReactNode }

/** A front end card's swatch line, title and one-line sub, with room on the right for controls. */
export function CardHead({ eyebrow, title, sub, tone = "front", children }: HeadProps) {
  return (
    <div className="curve-card-head curve-front-head">
      <div>
        <p className="curve-eyebrow">
          <span className={`curve-swatch curve-swatch--${tone}`} aria-hidden="true" />
          {eyebrow}
        </p>
        <h2>{title}</h2>
        {sub ? <p>{sub}</p> : null}
      </div>
      {children}
    </div>
  )
}

/** The share menu's place, bottom right like the signal strip's. */
export function ShareSlot({ children }: { children?: ReactNode }) {
  return (
    <div className="curve-card-share" data-slot="share">
      {children}
    </div>
  )
}

type AxisProps = { ticks: readonly Tick[]; left: number; right: number; labelX: number; zero?: number }

/** Gridlines across the plot with mono labels on the right, as the Paper boards draw them. A zero line is drawn stronger. */
export function RightAxis({ ticks, left, right, labelX, zero }: AxisProps) {
  return (
    <g className="curve-axis" aria-hidden="true">
      {ticks.map(({ pos, label }) => (
        <g key={`${pos}-${label}`}>
          <line className={pos === zero ? "curve-zero" : "curve-grid"} x1={left} x2={right} y1={pos} y2={pos} />
          <text className="curve-axis-text" x={labelX} y={pos} dominantBaseline="middle">
            {label}
          </text>
        </g>
      ))}
    </g>
  )
}

type BottomProps = { ticks: readonly Tick[]; y: number; edges?: { left: number; right: number } }

/** Time or tenor labels under a plot. Labels at the plot's ends are anchored inward so they never spill. */
export function BottomLabels({ ticks, y, edges }: BottomProps) {
  const anchor = (pos: number) => (edges && pos <= edges.left + 1 ? "start" : edges && pos >= edges.right - 1 ? "end" : "middle")
  return (
    <g className="curve-axis" aria-hidden="true">
      {ticks.map(({ pos, label }) => (
        <text key={`${pos}-${label}`} className="curve-axis-text" x={pos} y={y} textAnchor={anchor(pos)}>
          {label}
        </text>
      ))}
    </g>
  )
}

/** Gridline values spaced `step` apart across a domain. */
export function steps([lo, hi]: readonly [number, number], step: number): number[] {
  const count = Math.round((hi - lo) / step)
  return Array.from({ length: count + 1 }, (_, i) => Number((lo + i * step).toFixed(4)))
}

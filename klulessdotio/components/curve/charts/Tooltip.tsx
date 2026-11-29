import type { ReactNode } from "react"

type Props = { x: number; y: number; place?: "above" | "below"; children: ReactNode }

/** Sits above the point (x, y) inside a relatively positioned chart container, or below it where asked. It never takes the pointer. */
export function Tooltip({ x, y, place = "above", children }: Props) {
  return (
    <div className="curve-tooltip" role="tooltip" data-place={place} style={{ left: x, top: y }}>
      {children}
    </div>
  )
}

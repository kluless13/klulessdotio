import type { ReactNode } from "react"

type Props = { x: number; y: number; children: ReactNode }

/** Sits above the point (x, y) inside a relatively positioned chart container. It never takes the pointer. */
export function Tooltip({ x, y, children }: Props) {
  return (
    <div className="curve-tooltip" role="tooltip" style={{ left: x, top: y }}>
      {children}
    </div>
  )
}

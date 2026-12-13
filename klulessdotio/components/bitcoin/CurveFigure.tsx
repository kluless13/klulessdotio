"use client"

import { motion } from "framer-motion"
import { onCircle, polarXY, round2 } from "@/lib/bitcoin/polar"
import { TOY, toyPoints, type Affine, type Hop } from "@/lib/bitcoin/toy-curve"

const POINTS = toyPoints()
const TICKS = Array.from({ length: TOY.p }, (_, x) => x)

type Geometry = { size: number; rIn: number; rOut: number; c: number }

const geometryFor = (size: number): Geometry => ({ size, c: size / 2, rIn: round2(size * 0.24), rOut: round2(size * 0.42) })
const place = (pt: Affine, g: Geometry) => polarXY(pt, g.size, g.rIn, g.rOut)
const fmt = (pt: Affine) => `(${pt.x}, ${pt.y})`

/** A label pushed a little further out along the point's own spoke, so labels don't sit on the dots. */
function labelAt(pt: Affine, g: Geometry, push: number) {
  const { cx, cy } = place(pt, g)
  const dx = cx - g.c
  const dy = cy - g.c
  const len = Math.hypot(dx, dy) || 1
  return { x: round2(cx + (dx / len) * push), y: round2(cy + (dy / len) * push), anchor: (dx < -4 ? "end" : dx > 4 ? "start" : "middle") as "end" | "start" | "middle" }
}

function Rings({ g }: { g: Geometry }) {
  return (
    <g className="bq-rings">
      <circle cx={g.c} cy={g.c} r={g.rIn} />
      <circle cx={g.c} cy={g.c} r={g.rOut} />
      {TICKS.map((x) => {
        const from = onCircle(x / TOY.p, g.size, g.rOut + 10)
        const to = onCircle(x / TOY.p, g.size, g.rOut + (x % 10 === 0 ? 18 : 14))
        return <line key={x} x1={from.cx} y1={from.cy} x2={to.cx} y2={to.cy} />
      })}
      {TICKS.filter((x) => x % 10 === 0).map((x) => {
        const at = onCircle(x / TOY.p, g.size, g.rOut + 30)
        return (
          <text key={x} x={at.cx} y={at.cy} className="bq-tick-label">
            {x}
          </text>
        )
      })}
    </g>
  )
}

function HopPath({ hops, g, reduced }: { hops: readonly Hop[]; g: Geometry; reduced: boolean }) {
  const affine = hops.filter((h): h is Hop & { point: Affine } => h.point !== null)
  return (
    <g className="bq-hops">
      {affine.slice(1).map((hop, i) => {
        const from = place(affine[i].point, g)
        const to = place(hop.point, g)
        const d = `M ${from.cx} ${from.cy} L ${to.cx} ${to.cy}`
        return reduced ? (
          <path key={hop.k} d={d} />
        ) : (
          <motion.path key={hop.k} d={d} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.45 }} />
        )
      })}
      {affine.map((hop, i) => {
        const { cx, cy } = place(hop.point, g)
        const last = i === affine.length - 1
        const label = labelAt(hop.point, g, last ? 16 : 11)
        return (
          <g key={hop.k} data-hop={hop.k}>
            {last ? <circle cx={cx} cy={cy} r={9} className="bq-hop-ring" /> : null}
            <circle cx={cx} cy={cy} r={i === 0 ? 0 : 5.5} className="bq-hop-dot" />
            {i === 0 ? null : (
              <text x={label.x} y={label.y} textAnchor={label.anchor} className={last ? "bq-hop-label bq-hop-last" : "bq-hop-label"}>
                {last ? `${hop.k}G = ${fmt(hop.point)}` : `${hop.k}G`}
              </text>
            )}
          </g>
        )
      })}
    </g>
  )
}

/**
 * The 78 points of y² = x³ + 7 over 67, laid around a circle: x sets the angle, y the distance from the centre.
 * With hops, it draws the first `shown` steps of double-and-add from G.
 */
export function CurveFigure({ size, hops, shown, reduced = false }: { size: number; hops?: readonly Hop[]; shown?: number; reduced?: boolean }) {
  const g = geometryFor(size)
  const visible = hops ? hops.slice(0, shown ?? hops.length) : []
  const gPos = place(TOY.G, g)
  const gLabel = labelAt(TOY.G, g, 11)
  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      className="bq-figure"
      role="img"
      aria-label={hops ? `Hops from G toward ${visible.length} steps of the key` : "The 78 points of y² = x³ + 7 modulo 67, around a circle"}
      data-motion={reduced ? "off" : "on"}
    >
      <Rings g={g} />
      <g className="bq-points">
        {POINTS.map((pt) => {
          const { cx, cy } = place(pt, g)
          return <circle key={`${pt.x}-${pt.y}`} cx={cx} cy={cy} r={2.6} data-point="" />
        })}
      </g>
      <text x={g.c} y={g.c - 4} className="bq-centre">
        y² = x³ + 7
      </text>
      <text x={g.c} y={g.c + 16} className="bq-centre-small">
        mod 67 · 79 points
      </text>
      {visible.length ? <HopPath hops={visible} g={g} reduced={reduced} /> : null}
      <circle cx={gPos.cx} cy={gPos.cy} r={6} className="bq-g-dot" />
      <text x={gLabel.x} y={gLabel.y} textAnchor={gLabel.anchor} className="bq-g-label">
        {hops ? "G" : "G = (2, 22)"}
      </text>
    </svg>
  )
}

"use client"

import { motion, useReducedMotion } from "framer-motion"
import { BAR_STAGGER, CURVE_DRAW } from "@/lib/motion"

export type Bar = {
  key: string
  /** Left edge of the bar's slot. */
  x: number
  /** Top edge. */
  y: number
  height: number
  /** Hangs below the baseline, so the rounded end is the bottom. */
  down?: boolean
}

type Props = { bars: readonly Bar[]; slot: number; color: string; gap?: number; radius?: number }

function barPath({ x, y, height, down }: Bar, width: number, radius: number): string {
  const r = Math.min(radius, width / 2, height)
  const right = x + width
  const bottom = y + height
  if (down) return `M${x},${y}L${right},${y}L${right},${bottom - r}A${r},${r} 0 0 1 ${right - r},${bottom}L${x + r},${bottom}A${r},${r} 0 0 1 ${x},${bottom - r}Z`
  return `M${x},${bottom}L${x},${y + r}A${r},${r} 0 0 1 ${x + r},${y}L${right - r},${y}A${r},${r} 0 0 1 ${right},${y + r}L${right},${bottom}Z`
}

/** Bars with rounded free ends and a gap between neighbours. They rise from the baseline, one after another. */
export function Bars({ bars, slot, color, gap = 2, radius = 4 }: Props) {
  const reduced = useReducedMotion()
  const width = Math.max(0, slot - gap)
  return (
    <g>
      {bars
        .filter((bar) => bar.height > 0)
        .map((bar, i) => {
          const d = barPath({ ...bar, x: bar.x + gap / 2 }, width, radius)
          if (reduced) return <path key={bar.key} d={d} fill={color} />
          return (
            <motion.path
              key={bar.key}
              d={d}
              fill={color}
              style={{ originY: bar.down ? 0 : 1 }}
              initial={{ scaleY: 0 }}
              animate={{ scaleY: 1 }}
              transition={{ ...CURVE_DRAW, delay: i * BAR_STAGGER }}
            />
          )
        })}
    </g>
  )
}

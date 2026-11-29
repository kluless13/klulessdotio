"use client"

import { motion, useReducedMotion } from "framer-motion"
import { CURVE_DRAW, FADE } from "@/lib/motion"
import type { Point } from "./scale"

type Props = {
  d?: string
  points?: readonly Point[]
  color: string
  dashed?: boolean
  /** Draw the line in. On by default; reduced motion shows it complete. */
  draw?: boolean
}

export function pathFromPoints(points: readonly Point[]): string {
  return points.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x},${y}`).join("")
}

/** A 2px line with round joins. Dashed lines fade in, since a dash pattern can't also be drawn on. */
export function LinePath({ d, points = [], color, dashed = false, draw = true }: Props) {
  const reduced = useReducedMotion()
  const shape = {
    d: d ?? pathFromPoints(points),
    fill: "none",
    stroke: color,
    strokeWidth: 2,
    strokeLinejoin: "round" as const,
    strokeLinecap: "round" as const,
    ...(dashed ? { strokeDasharray: "6 5" } : {}),
  }
  const still = reduced || !draw
  if (dashed) return <motion.path {...shape} initial={still ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={CURVE_DRAW} />
  return (
    <motion.path
      {...shape}
      initial={still ? false : { pathLength: 0, opacity: 0 }}
      animate={{ pathLength: 1, opacity: 1 }}
      transition={{ pathLength: CURVE_DRAW, opacity: FADE }}
    />
  )
}

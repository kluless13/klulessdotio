"use client"

import { motion, useReducedMotion } from "framer-motion"
import { FADE } from "@/lib/motion"
import type { Point } from "./scale"

type Props = { upper: readonly Point[]; lower: readonly Point[]; color: string; opacity?: number }

/** The area between two lines, such as a percentile range. */
export function Band({ upper, lower, color, opacity = 0.16 }: Props) {
  const reduced = useReducedMotion()
  const edge = [...upper, ...[...lower].reverse()]
  const d = `${edge.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x},${y}`).join("")}Z`
  if (reduced) return <path d={d} fill={color} fillOpacity={opacity} />
  return <motion.path d={d} fill={color} initial={{ fillOpacity: 0 }} animate={{ fillOpacity: opacity }} transition={FADE} />
}

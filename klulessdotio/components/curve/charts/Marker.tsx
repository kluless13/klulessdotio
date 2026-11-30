"use client"

import { motion, useReducedMotion } from "framer-motion"
import { FADE } from "@/lib/motion"

type Props = { cx: number; cy: number; color: string; r?: number }

/** A dot at least 8px across, ringed in the surface colour so it reads over a line. */
export function Marker({ cx, cy, color, r = 5 }: Props) {
  const reduced = useReducedMotion()
  const shape = { cx, cy, r: Math.max(4, r), fill: color, stroke: "var(--curve-surface)", strokeWidth: 2 }
  return <motion.circle {...shape} initial={reduced ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={FADE} />
}

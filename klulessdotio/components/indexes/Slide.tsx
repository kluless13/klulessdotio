"use client"

import { motion, useReducedMotion } from "framer-motion"
import type { ReactNode } from "react"
import { FADE, GROW } from "@/lib/motion"

/** The card column slides up 12px and fades in when you switch index. The side list stays put. */
export function Slide({ id, children }: { id: string; children: ReactNode }) {
  const reduced = useReducedMotion()
  return (
    <motion.div
      key={id}
      className="ix-content"
      initial={reduced ? { opacity: 0 } : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={reduced ? FADE : { opacity: FADE, y: GROW }}
    >
      {children}
    </motion.div>
  )
}

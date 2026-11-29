"use client"

import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import type { ReactNode } from "react"
import { FADE, GROW } from "@/lib/motion"

type Props = { id: string; children: ReactNode }

const CLOSED = { height: 0, opacity: 0, overflow: "hidden" } as const
const OPEN = { height: "auto", opacity: 1, transitionEnd: { overflow: "visible" } } as const

/** Swaps the selected segment's content: the old one eases shut, then the new one eases open. Carries the segment's id as its anchor. */
export function Section({ id, children }: Props) {
  const reduced = useReducedMotion()
  const transition = reduced ? { duration: 0 } : { height: GROW, opacity: FADE }
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div key={id} id={id} className="curve-section" initial={reduced ? false : CLOSED} animate={OPEN} exit={CLOSED} transition={transition}>
        {children}
      </motion.div>
    </AnimatePresence>
  )
}

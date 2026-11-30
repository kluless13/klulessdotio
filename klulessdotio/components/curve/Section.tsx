"use client"

import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import type { ReactNode } from "react"
import { FADE, GROW } from "@/lib/motion"

type Props = { id: string; children: ReactNode }

// The whole section arrives as one piece: a fade with a short rise. A height reveal would uncover it top-down,
// so the signal strip showed before the cards below it.
const HIDDEN = { opacity: 0, y: 12 } as const
const SHOWN = { opacity: 1, y: 0 } as const
const GONE = { opacity: 0, y: 0, transition: { duration: 0.12, ease: "easeIn" } } as const

/** Swaps the selected segment's content: the old one fades out, then the new one fades in whole. Carries the segment's id as its anchor. */
export function Section({ id, children }: Props) {
  const reduced = useReducedMotion()
  const transition = reduced ? { duration: 0 } : { opacity: FADE, y: GROW }
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={id}
        id={id}
        className="curve-section"
        initial={reduced ? false : HIDDEN}
        animate={SHOWN}
        exit={reduced ? undefined : GONE}
        transition={transition}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  )
}

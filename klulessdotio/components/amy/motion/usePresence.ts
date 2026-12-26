"use client"

import { useEffect, useState } from "react"

export type Presence = { mounted: boolean; closing: boolean }

/** What to show for an open flag right now: opening shows at once, closing keeps it mounted until its exit animation ends. Pure so it can be tested. */
export function presenceFor(open: boolean, mounted: boolean): Presence {
  if (open) return { mounted: true, closing: false }
  return { mounted, closing: mounted }
}

/**
 * Keeps a panel on screen for `exitMs` after it is asked to close, so it can ease out
 * instead of vanishing. `closing` is true during that time.
 */
export function usePresence(open: boolean, exitMs: number): Presence {
  const [mounted, setMounted] = useState(open)

  useEffect(() => {
    if (open) {
      setMounted(true)
      return
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (reduced) {
      setMounted(false)
      return
    }
    const timer = setTimeout(() => setMounted(false), exitMs)
    return () => clearTimeout(timer)
  }, [open, exitMs])

  return presenceFor(open, mounted)
}

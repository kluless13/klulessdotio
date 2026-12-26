"use client"

import { useEffect, useRef, useState, type RefObject } from "react"

/** How long the popovers take to fade and settle, in and out (matches checkout-pickers.css) */
export const POP_MS = 180

/**
 * Keeps a popover mounted while it fades out, so closing is as soft as opening.
 * With reduced motion it simply disappears.
 */
export function usePresence(open: boolean): { mounted: boolean; closing: boolean } {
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
    const timer = setTimeout(() => setMounted(false), POP_MS)
    return () => clearTimeout(timer)
  }, [open])

  return { mounted: mounted || open, closing: mounted && !open }
}

/** Calls onOutside when a press lands outside the wrapper, while active */
export function useOutsidePress(ref: RefObject<HTMLElement | null>, active: boolean, onOutside: () => void): void {
  const handler = useRef(onOutside)
  handler.current = onOutside

  useEffect(() => {
    if (!active) return
    const onDown = (event: PointerEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) handler.current()
    }
    document.addEventListener("pointerdown", onDown)
    return () => document.removeEventListener("pointerdown", onDown)
  }, [ref, active])
}

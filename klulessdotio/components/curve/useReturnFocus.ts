"use client"

import { useEffect, useRef, type RefObject } from "react"

/**
 * When a popover closes and took focus with it (focus fell back to the body), hand focus back to the button that opened it.
 * If the user has already moved focus somewhere else, such as by clicking another control, it is left there.
 */
export function useReturnFocus(open: boolean, trigger: RefObject<HTMLElement>) {
  const wasOpen = useRef(open)
  useEffect(() => {
    const active = document.activeElement
    if (wasOpen.current && !open && (!active || active === document.body)) trigger.current?.focus()
    wasOpen.current = open
  }, [open, trigger])
}

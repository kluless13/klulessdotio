"use client"

import { useEffect, useRef } from "react"

/** On phones the side list is one swipeable row. This centres the current index's chip in it; on desktop the list doesn't scroll sideways, so it does nothing. */
export function ScrollToCurrent({ current }: { current: string | null }) {
  const marker = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const list = marker.current?.closest<HTMLElement>(".ix-list")
    const row = list?.querySelector<HTMLElement>('[aria-current="page"]')
    if (!list || !row || list.scrollWidth <= list.clientWidth) return
    const box = list.getBoundingClientRect()
    const chip = row.getBoundingClientRect()
    list.scrollLeft = list.scrollLeft + chip.left - box.left - (box.width - chip.width) / 2
  }, [current])
  return <span ref={marker} hidden />
}

"use client"

import { useEffect, useRef, useState, type CSSProperties } from "react"
import { Exhibit, type ExhibitState } from "@/components/library/exhibits"

/** What to measure: the button itself when its surface is stretched to fill the stage, else the whole exhibit. */
function measured(stage: HTMLElement, fill: boolean): HTMLElement | null {
  const button = fill ? stage.querySelector<HTMLElement>(".lx-surface > *") : null
  return button ?? stage.querySelector<HTMLElement>(".lx")
}

/**
 * An exhibit scaled as large as `cap` allows while still fitting its stage. A transform doesn't change
 * an element's layout size, so the exhibit's own size can be read at any scale.
 */
export function FitStage({ slug, state, cap, fill, className }: { slug: string; state: ExhibitState; cap: number; fill: boolean; className: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(cap)

  useEffect(() => {
    const stage = ref.current
    if (!stage) return
    const fit = () => {
      const target = measured(stage, fill)
      if (!target || !target.offsetWidth || !target.offsetHeight) return
      // Room kept clear around the button (so lifts and shadows aren't cut off) comes from the stylesheet.
      const css = getComputedStyle(stage)
      const padX = parseFloat(css.getPropertyValue("--fit-pad-x")) || 0
      const padY = parseFloat(css.getPropertyValue("--fit-pad-y")) || 0
      const roomX = (stage.clientWidth - padX * 2) / target.offsetWidth
      const roomY = (stage.clientHeight - padY * 2) / target.offsetHeight
      setScale(Math.max(0.1, Math.min(cap, roomX, roomY)))
    }
    fit()
    if (typeof ResizeObserver === "undefined") return
    const observer = new ResizeObserver(fit)
    observer.observe(stage)
    const target = measured(stage, fill)
    if (target) observer.observe(target)
    return () => observer.disconnect()
  }, [slug, cap, fill])

  return (
    <div ref={ref} className={className} style={{ "--s": scale } as CSSProperties}>
      <Exhibit slug={slug} state={state} scale={scale} />
    </div>
  )
}

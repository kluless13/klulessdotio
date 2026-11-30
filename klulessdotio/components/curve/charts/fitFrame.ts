"use client"

import { useEffect, useState } from "react"

export type Plot = { readonly left: number; readonly right: number; readonly top: number; readonly bottom: number }
/**
 * A chart's drawing box as the Paper board draws it, in viewBox units. `narrowRight` is the right margin to use when
 * drawn narrower, for a chart whose design leaves more room for its axis labels than they need.
 */
export type Design = { readonly w: number; readonly h: number; readonly plot: Plot; readonly narrowRight?: number }
export type Frame = { W: number; H: number; PLOT: Plot }

/** On a phone a chart is drawn at least this tall, so it reads as a chart and not a strip. */
export const MIN_CHART_H = 200

const designFrame = (d: Design): Frame => ({ W: d.w, H: d.h, PLOT: d.plot })

/**
 * The frame for a chart drawn `width` pixels wide. With room, the design frame. Narrower, a frame in real pixels:
 * the same margins (so the axis column and label rows keep their size and text stays at its CSS size), the design's
 * shape where that is at least 200 tall, else 200 tall.
 */
export function fitFrame(d: Design, width: number | null): Frame {
  if (!width || width >= d.w) return designFrame(d)
  const W = Math.round(width)
  const H = Math.max(MIN_CHART_H, Math.round((d.h * W) / d.w))
  const right = W - (d.narrowRight ?? d.w - d.plot.right)
  return { W, H, PLOT: { left: d.plot.left, top: d.plot.top, right, bottom: H - (d.h - d.plot.bottom) } }
}

/** The element's drawn width, kept current as the layout changes. Null until measured, or where there is no ResizeObserver. */
export function useWidth<T extends Element>(): [(el: T | null) => void, number | null] {
  // A callback ref, so a chart that first renders its empty note still starts measuring once its svg appears.
  const [el, setEl] = useState<T | null>(null)
  const [width, setWidth] = useState<number | null>(null)
  useEffect(() => {
    if (!el || typeof ResizeObserver === "undefined") return
    const observer = new ResizeObserver(([entry]) => setWidth(Math.round(entry.contentRect.width) || null))
    observer.observe(el)
    return () => observer.disconnect()
  }, [el])
  return [setEl, width]
}

/** The chart's frame for its drawn width: put the ref on the chart's svg. */
export function useFitFrame(d: Design): [(el: SVGSVGElement | null) => void, Frame] {
  const [ref, width] = useWidth<SVGSVGElement>()
  return [ref, fitFrame(d, width)]
}

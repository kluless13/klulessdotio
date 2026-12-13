"use client"

import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type RefObject } from "react"

export type ViewBox = { x: number; y: number; w: number; h: number }

export const MAX_ZOOM = 8

/** Keep the view inside the map and between 1x and MAX_ZOOM. */
export function clampView(v: ViewBox, width: number, height: number): ViewBox {
  const w = Math.min(width, Math.max(width / MAX_ZOOM, v.w))
  const h = (w / width) * height
  const x = Math.min(width - w, Math.max(0, v.x))
  const y = Math.min(height - h, Math.max(0, v.y))
  return { x, y, w, h }
}

/** Zoom by `factor` (above 1 zooms in) around a point given in map units. */
export function zoomAt(v: ViewBox, factor: number, cx: number, cy: number, width: number, height: number): ViewBox {
  const w = v.w / factor
  const h = v.h / factor
  return clampView({ x: cx - ((cx - v.x) * w) / v.w, y: cy - ((cy - v.y) * h) / v.h, w, h }, width, height)
}

/** Drag to pan, wheel or buttons to zoom. The view lives in map units, so pins and paths never re-project. */
export function useViewBox(svgRef: RefObject<SVGSVGElement>, width: number, height: number) {
  const full: ViewBox = { x: 0, y: 0, w: width, h: height }
  const [view, setView] = useState<ViewBox>(full)
  const drag = useRef<{ id: number; x: number; y: number; moved: boolean } | null>(null)

  const toMap = useCallback(
    (clientX: number, clientY: number, v: ViewBox) => {
      const rect = svgRef.current?.getBoundingClientRect()
      if (!rect || rect.width === 0) return { x: v.x + v.w / 2, y: v.y + v.h / 2 }
      return { x: v.x + ((clientX - rect.left) / rect.width) * v.w, y: v.y + ((clientY - rect.top) / rect.height) * v.h }
    },
    [svgRef],
  )

  // Only a pinch (which browsers send as ctrl + wheel) or a held ctrl/cmd zooms, so plain scrolling still moves the page.
  // It needs a non-passive listener so the page doesn't zoom or scroll at the same time.
  useEffect(() => {
    const svg = svgRef.current
    if (!svg) return
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return
      e.preventDefault()
      setView((v) => {
        const p = toMap(e.clientX, e.clientY, v)
        return zoomAt(v, Math.exp(-e.deltaY * 0.002), p.x, p.y, width, height)
      })
    }
    svg.addEventListener("wheel", onWheel, { passive: false })
    return () => svg.removeEventListener("wheel", onWheel)
  }, [svgRef, toMap, width, height])

  const onPointerDown = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (e.button !== 0) return
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false }
  }
  const onPointerMove = (e: ReactPointerEvent<SVGSVGElement>) => {
    const d = drag.current
    const rect = svgRef.current?.getBoundingClientRect()
    if (!d || d.id !== e.pointerId || !rect || rect.width === 0) return
    const dx = e.clientX - d.x
    const dy = e.clientY - d.y
    if (!d.moved && Math.hypot(dx, dy) < 4) return
    if (!d.moved) svgRef.current?.setPointerCapture(e.pointerId)
    d.moved = true
    d.x = e.clientX
    d.y = e.clientY
    setView((v) => clampView({ ...v, x: v.x - (dx / rect.width) * v.w, y: v.y - (dy / rect.height) * v.h }, width, height))
  }
  const onPointerUp = (e: ReactPointerEvent<SVGSVGElement>) => {
    const d = drag.current
    if (d && d.id === e.pointerId && d.moved) svgRef.current?.releasePointerCapture(e.pointerId)
  }
  /** True right after a drag, so the click that ends it doesn't also select a pin. */
  const wasDrag = () => {
    const moved = drag.current?.moved ?? false
    drag.current = null
    return moved
  }

  const zoomBy = (factor: number) => setView((v) => zoomAt(v, factor, v.x + v.w / 2, v.y + v.h / 2, width, height))
  const focus = (x: number, y: number, zoom: number) =>
    setView((v) => {
      const target = Math.max(zoom, width / v.w)
      const w = width / target
      const h = height / target
      return clampView({ x: x - w / 2, y: y - h / 2, w, h }, width, height)
    })
  const reset = () => setView(full)

  return { view, zoom: width / view.w, zoomBy, focus, reset, wasDrag, handlers: { onPointerDown, onPointerMove, onPointerUp, onPointerCancel: onPointerUp } }
}

"use client"

import { animate, useReducedMotion } from "framer-motion"
import { useEffect, useRef, useState } from "react"
import { CURVE_DRAW } from "@/lib/motion"

export type NumFormat = "pct" | "bp" | "plain"

export function formatNum(value: number, format: NumFormat, decimals = 2): string {
  if (format === "pct") return `${value.toFixed(2)}%`
  if (format === "bp") {
    const bp = Math.round(value)
    if (bp === 0) return "0bp"
    return `${bp > 0 ? "+" : "−"}${Math.abs(bp)}bp`
  }
  return value.toFixed(decimals)
}

type Props = { value: number; format: NumFormat; decimals?: number }

/** A number in the mono face. Off screen at mount it waits at 0 and counts up once when seen; later changes count from the old value. */
export function Num({ value, format, decimals }: Props) {
  const reduced = useReducedMotion()
  const ref = useRef<HTMLSpanElement>(null)
  const [shown, setShown] = useState(value)
  const shownRef = useRef(value)
  const valueRef = useRef(value)
  const waiting = useRef(false)
  const mounted = useRef(false)
  const controls = useRef<{ stop: () => void } | null>(null)
  valueRef.current = value

  const show = (n: number) => {
    shownRef.current = n
    setShown(n)
  }
  const countTo = (from: number, to: number) => {
    controls.current?.stop()
    controls.current = animate(from, to, { ...CURVE_DRAW, onUpdate: show })
  }

  useEffect(() => {
    const el = ref.current
    if (reduced || !el || typeof IntersectionObserver === "undefined") return
    let first = true
    const observer = new IntersectionObserver((entries) => {
      const seen = entries.some((entry) => entry.isIntersecting)
      if (first && !seen) {
        waiting.current = true
        show(0)
      } else if (seen && waiting.current) {
        waiting.current = false
        countTo(0, valueRef.current)
      }
      if (seen) observer.disconnect()
      first = false
    })
    observer.observe(el)
    return () => {
      observer.disconnect()
      controls.current?.stop()
    }
  }, [reduced])

  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true
      return
    }
    if (reduced) show(value)
    else if (!waiting.current) countTo(shownRef.current, value)
  }, [value, reduced])

  return (
    <span ref={ref} className="curve-num">
      {formatNum(reduced ? value : shown, format, decimals)}
    </span>
  )
}

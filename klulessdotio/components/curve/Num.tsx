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

/** A number in the mono face that counts up to its value. Reduced motion shows the value at once. */
export function Num({ value, format, decimals }: Props) {
  const reduced = useReducedMotion()
  const [shown, setShown] = useState(value)
  const from = useRef(0)

  useEffect(() => {
    if (reduced) {
      setShown(value)
      from.current = value
      return
    }
    const controls = animate(from.current, value, {
      ...CURVE_DRAW,
      onUpdate: (latest) => {
        from.current = latest
        setShown(latest)
      },
    })
    return () => controls.stop()
  }, [value, reduced])

  return <span className="curve-num">{formatNum(reduced ? value : shown, format, decimals)}</span>
}

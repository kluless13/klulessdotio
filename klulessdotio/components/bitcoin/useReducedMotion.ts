"use client"

import { useEffect, useState } from "react"
import { watchReducedMotion } from "@/lib/reduced-motion"

/** The visitor's reduce-motion setting, kept current if they change it while the page is open. */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false)
  useEffect(() => watchReducedMotion(setReduced), [])
  return reduced
}

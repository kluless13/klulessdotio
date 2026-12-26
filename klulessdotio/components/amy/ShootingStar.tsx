"use client"

import { useEffect, useRef } from "react"

const FIRST_DELAY_MS = 2500
const MIN_GAP_MS = 5500
const MAX_GAP_MS = 13500

/** Soft colours a meteor can burn with: mostly moonlit ivory, sometimes lilac or a cold blue */
const TINTS = ["#fff4e2", "#fff4e2", "#e4d6ff", "#d3e2ff"] as const

export type Flight = {
  leftPct: number
  topPct: number
  /** Direction of travel in degrees, clockwise from pointing right: 90 is straight down */
  angle: number
  travel: number
  tail: number
  thickness: number
  durationMs: number
  brightness: number
  tint: string
  gapMs: number
}

const between = (random: () => number, min: number, max: number) => min + random() * (max - min)

/** Where the next star starts, which way it falls and how it looks. Pure so it can be tested. */
export function nextFlight(random: () => number = Math.random): Flight {
  const rightward = random() < 0.5
  // Always falling, never straight down or flat: a shallow to steep slant either way
  const slant = between(random, 18, 70)
  const angle = rightward ? slant : 180 - slant
  // Start on the side it falls away from, so it crosses the sky instead of leaving it at once
  const leftPct = rightward ? between(random, 4, 62) : between(random, 38, 96)
  const tail = between(random, 90, 260)
  return {
    leftPct,
    topPct: between(random, 3, 42),
    angle,
    travel: between(random, 260, 620),
    tail,
    thickness: between(random, 1, 2.4),
    // Long tails linger a little longer than short quick ones
    durationMs: between(random, 650, 1050) + tail * 2.2,
    brightness: between(random, 0.55, 1),
    tint: TINTS[Math.floor(random() * TINTS.length)],
    gapMs: between(random, MIN_GAP_MS, MAX_GAP_MS),
  }
}

/** One shooting star crosses the sky every 5 to 14 seconds, each from a new place, in a new direction and its own size and colour. Hidden for reduced motion, paused while the tab is hidden. */
export function ShootingStar() {
  const starRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const star = starRef.current
    if (!star) return
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)")
    let timer: number | undefined

    const fly = () => {
      const flight = nextFlight()
      if (!reduced.matches && document.visibilityState === "visible") {
        star.classList.remove("is-flying")
        star.style.left = `${flight.leftPct}%`
        star.style.top = `${flight.topPct}%`
        star.style.setProperty("--angle", `${flight.angle}deg`)
        star.style.setProperty("--travel", `${flight.travel}px`)
        star.style.setProperty("--tail", `${flight.tail}px`)
        star.style.setProperty("--thick", `${flight.thickness}`)
        star.style.setProperty("--dur", `${flight.durationMs}ms`)
        star.style.setProperty("--peak", `${flight.brightness}`)
        star.style.setProperty("--tint", flight.tint)
        // Restart the animation from the first frame
        void star.offsetWidth
        star.classList.add("is-flying")
      }
      timer = window.setTimeout(fly, flight.gapMs)
    }

    timer = window.setTimeout(fly, FIRST_DELAY_MS)
    return () => window.clearTimeout(timer)
  }, [])

  return (
    <div className="amy-star-sky" aria-hidden="true">
      <span ref={starRef} className="amy-star" />
    </div>
  )
}

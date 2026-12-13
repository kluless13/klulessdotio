"use client"

import { useCallback, useEffect, useRef, useState } from "react"

export type HopPlayer = {
  shown: number
  playing: boolean
  step: () => void
  play: () => void
  pause: () => void
  reset: () => void
}

/**
 * How many of `total` hops are on screen. Starts with the first; Play adds one every `intervalMs` until all are shown.
 * The one timer lives here, and is cleared on pause, reset, unmount and whenever reduced motion turns on.
 */
export function useHopPlayer(total: number, opts: { reduced: boolean; intervalMs?: number }): HopPlayer {
  const { reduced, intervalMs = 700 } = opts
  const [shown, setShown] = useState(1)
  const [playing, setPlaying] = useState(false)
  const timer = useRef<ReturnType<typeof setInterval> | null>(null)

  const stopTimer = useCallback(() => {
    if (timer.current !== null) clearInterval(timer.current)
    timer.current = null
  }, [])

  const pause = useCallback(() => {
    stopTimer()
    setPlaying(false)
  }, [stopTimer])

  const reset = useCallback(() => {
    pause()
    setShown(1)
  }, [pause])

  const step = useCallback(() => setShown((n) => Math.min(total, n + 1)), [total])

  const play = useCallback(() => {
    stopTimer()
    setShown((n) => (n >= total ? 1 : n))
    setPlaying(true)
    timer.current = setInterval(() => setShown((n) => Math.min(total, n + 1)), intervalMs)
  }, [intervalMs, stopTimer, total])

  useEffect(() => {
    if (playing && shown >= total) pause()
  }, [pause, playing, shown, total])

  useEffect(() => {
    if (reduced) pause()
  }, [pause, reduced])

  useEffect(() => stopTimer, [stopTimer])

  return { shown, playing, step, play, pause, reset }
}

"use client"

import { forwardRef, useEffect, useState } from "react"
import { watchReducedMotion } from "@/lib/reduced-motion"
import { pauseUndo, resumeUndo, undoRemove } from "./undo"
import { UNDO_MS, remainingAt, secondsLeft, type Pending } from "./undo-logic"

const TICK_MS = 100

function UndoIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M9 14l-4 -4l4 -4M5 10h11a4 4 0 1 1 0 8h-1" />
    </svg>
  )
}

/** Re-renders every tick while the line is on screen, so the seconds and the bar move */
function useNow(): number {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), TICK_MS)
    return () => clearInterval(timer)
  }, [])
  return now
}

/**
 * The folded row after removing: "<title> removed", seconds left, Undo, and a thin bar running down
 * over ten seconds. Hovering the line or focusing Undo pauses it. With reduced motion the bar stays still.
 */
export const RemovedLine = forwardRef<HTMLDivElement, { pending: Pending; onUndone?: (key: string) => void }>(function RemovedLine(
  { pending, onUndone },
  ref,
) {
  const now = useNow()
  const [reduced, setReduced] = useState(false)
  useEffect(() => watchReducedMotion(setReduced), [])

  const fraction = reduced ? 1 : remainingAt(pending, now) / UNDO_MS
  const undo = () => {
    undoRemove(pending.key)
    onUndone?.(pending.key)
  }

  return (
    <div
      ref={ref}
      tabIndex={-1}
      className="amy-removed"
      onMouseEnter={() => pauseUndo(pending.key)}
      onMouseLeave={() => resumeUndo(pending.key)}
    >
      <p className="amy-removed-text">{pending.title} removed</p>
      <span className="amy-sr" role="status">
        {pending.title} removed. Undo for 10 seconds.
      </span>
      <div className="amy-removed-side">
        <span className="amy-removed-secs" aria-hidden="true">
          {secondsLeft(pending, now)}s
        </span>
        <button
          type="button"
          className="amy-undo"
          aria-label={`Undo removing ${pending.title}`}
          onFocus={() => pauseUndo(pending.key)}
          onBlur={() => resumeUndo(pending.key)}
          onClick={undo}
        >
          <UndoIcon />
          Undo
        </button>
      </div>
      <span className="amy-removed-track" aria-hidden="true">
        <span className="amy-removed-bar" style={{ transform: `scaleX(${fraction})` }} />
      </span>
    </div>
  )
})

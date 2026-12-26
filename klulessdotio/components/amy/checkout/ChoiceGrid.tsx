"use client"

import { useEffect, useRef, useState, type KeyboardEvent } from "react"
import { moveIndex } from "./calendar"

/** selected: the chosen value; near: where the grid opens when nothing is chosen yet (a soft ring, not a fill) */
export type Choice = { key: string; label: string; spoken: string; selected: boolean; near?: boolean; disabled?: boolean }

type ChoiceGridProps = {
  label: string
  choices: readonly Choice[]
  cols: number
  startIndex: number
  onPick: (index: number) => void
  className?: string
}

/** The year and month pickers: a grid of buttons with one tab stop, arrow keys to move, centred on the current choice */
export function ChoiceGrid({ label, choices, cols, startIndex, onPick, className = "" }: ChoiceGridProps) {
  const [focusIndex, setFocusIndex] = useState(startIndex)
  const gridRef = useRef<HTMLDivElement>(null)
  const moved = useRef(false)

  // Open centred on the current choice, with focus on it
  useEffect(() => {
    const grid = gridRef.current
    const button = grid?.querySelectorAll<HTMLButtonElement>("button")[startIndex]
    if (!grid || !button) return
    grid.scrollTop = button.offsetTop - grid.clientHeight / 2 + button.offsetHeight / 2
    button.focus({ preventScroll: true })
  }, [startIndex])

  useEffect(() => {
    if (!moved.current) return
    gridRef.current?.querySelectorAll<HTMLButtonElement>("button")[focusIndex]?.focus()
  }, [focusIndex])

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const next = moveIndex(focusIndex, event.key, cols, choices.length)
    if (next === focusIndex && !["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) return
    event.preventDefault()
    if (choices[next]?.disabled) return
    moved.current = true
    setFocusIndex(next)
  }

  return (
    <div
      ref={gridRef}
      role="group"
      aria-label={label}
      className={`amy-cal-choices ${className}`}
      style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}
      onKeyDown={onKeyDown}
    >
      {choices.map((choice, i) => (
        <button
          key={choice.key}
          type="button"
          className={`amy-cal-choice${choice.selected ? " is-selected" : choice.near ? " is-near" : ""}`}
          tabIndex={i === focusIndex ? 0 : -1}
          disabled={choice.disabled}
          aria-pressed={choice.selected}
          aria-label={choice.spoken}
          onClick={() => onPick(i)}
        >
          {choice.label}
        </button>
      ))}
    </div>
  )
}

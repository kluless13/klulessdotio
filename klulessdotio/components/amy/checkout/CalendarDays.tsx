"use client"

import { useEffect, useRef, type KeyboardEvent } from "react"
import { WEEKDAYS, addDays, addMonths, clampToToday, formatSpoken, isAfter, monthGrid, sameDay, toIso, type Ymd } from "./calendar"

type DaysProps = {
  cursor: Ymd
  selected: Ymd | null
  today: Ymd
  /** True when the cursor moved by keyboard (or the view just opened), so focus should follow it */
  focusCursor: boolean
  onCursor: (next: Ymd) => void
  onPick: (day: Ymd) => void
}

const KEY_STEP: Record<string, (d: Ymd, shift: boolean) => Ymd> = {
  ArrowLeft: (d) => addDays(d, -1),
  ArrowRight: (d) => addDays(d, 1),
  ArrowUp: (d) => addDays(d, -7),
  ArrowDown: (d) => addDays(d, 7),
  PageUp: (d, shift) => addMonths(d, shift ? -12 : -1),
  PageDown: (d, shift) => addMonths(d, shift ? 12 : 1),
}

/** One month, Monday first. Arrows move a day or a week, Page Up and Page Down a month (with Shift, a year). */
export function CalendarDays({ cursor, selected, today, focusCursor, onCursor, onPick }: DaysProps) {
  const gridRef = useRef<HTMLDivElement>(null)
  const weeks = monthGrid(cursor.year, cursor.month)

  useEffect(() => {
    if (!focusCursor) return
    gridRef.current?.querySelector<HTMLButtonElement>(`[data-iso="${toIso(cursor)}"]`)?.focus({ preventScroll: true })
  }, [cursor, focusCursor])

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = KEY_STEP[event.key]
    if (!step) return
    event.preventDefault()
    onCursor(clampToToday(step(cursor, event.shiftKey), today))
  }

  return (
    <div className="amy-cal-days" ref={gridRef} onKeyDown={onKeyDown}>
      <div className="amy-cal-week amy-cal-weekdays" aria-hidden="true">
        {WEEKDAYS.map((name) => (
          <span key={name}>{name}</span>
        ))}
      </div>
      {weeks.map((week, w) => (
        <div className="amy-cal-week" key={w}>
          {week.map((day, d) => {
            if (day === null) return <span key={`blank-${d}`} className="amy-cal-blank" />
            const ymd = { year: cursor.year, month: cursor.month, day }
            const isSelected = sameDay(ymd, selected)
            const isToday = sameDay(ymd, today)
            const future = isAfter(ymd, today)
            return (
              <button
                key={day}
                type="button"
                data-iso={toIso(ymd)}
                className={`amy-cal-day${isSelected ? " is-selected" : ""}${isToday ? " is-today" : ""}`}
                tabIndex={day === cursor.day ? 0 : -1}
                disabled={future}
                aria-pressed={isSelected}
                aria-current={isToday ? "date" : undefined}
                aria-label={`${formatSpoken(ymd)}${isToday ? ", today" : ""}`}
                onClick={() => onPick(ymd)}
              >
                {day}
              </button>
            )
          })}
        </div>
      ))}
    </div>
  )
}

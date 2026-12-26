"use client"

import { useMemo, useState, type KeyboardEvent } from "react"
import { CalendarDays } from "./CalendarDays"
import { ChoiceGrid } from "./ChoiceGrid"
import {
  MONTHS,
  MONTHS_SHORT,
  addMonths,
  clampToToday,
  daysInMonth,
  isAfter,
  parseIso,
  startingPoint,
  toIso,
  todayYmd,
  yearRange,
  type Ymd,
} from "./calendar"

type View = "days" | "months" | "years"

type PopoverProps = {
  id: string
  label: string
  value: string
  closing: boolean
  onPick: (iso: string) => void
  onClose: (returnFocus: boolean) => void
}

function Chevron({ dir }: { dir: "left" | "right" | "down" }) {
  const d = { left: "M15 6l-6 6l6 6", right: "M9 6l6 6l-6 6", down: "M6 9l6 6l6 -6" }[dir]
  return (
    <svg width={dir === "down" ? 14 : 18} height={dir === "down" ? 14 : 18} viewBox="0 0 24 24" aria-hidden="true">
      <path d={d} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/** Moves the cursor to another year or month, keeping the day where it can and never going past today */
function shift(cursor: Ymd, year: number, month: number, today: Ymd): Ymd {
  return clampToToday({ year, month, day: Math.min(cursor.day, daysInMonth(year, month)) }, today)
}

/**
 * The birth date calendar: a month of days, with the month and year as a button that opens a year grid,
 * then a month grid, so going back decades takes two clicks. No future dates.
 */
export function CalendarPopover({ id, label, value, closing, onPick, onClose }: PopoverProps) {
  const today = useMemo(() => todayYmd(new Date()), [])
  const selected = parseIso(value)
  const [view, setView] = useState<View>(selected ? "days" : "years")
  const [cursor, setCursor] = useState<Ymd>(() => clampToToday(startingPoint(value, today), today))
  const [focusCursor, setFocusCursor] = useState(true)

  const years = yearRange(today)
  const atLatest = cursor.year === today.year && cursor.month === today.month
  const atEarliest = cursor.year === years[years.length - 1] && cursor.month === 0

  const step = (months: number) => {
    setFocusCursor(false)
    setCursor((c) => clampToToday(addMonths(c, months), today))
  }

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Escape") return
    event.preventDefault()
    event.stopPropagation()
    onClose(true)
  }

  const yearChoices = years.map((year) => ({
    key: String(year),
    label: String(year),
    spoken: String(year),
    selected: selected?.year === year,
    near: !selected && year === cursor.year,
  }))
  const monthChoices = MONTHS_SHORT.map((short, month) => ({
    key: short,
    label: short,
    spoken: `${MONTHS[month]} ${cursor.year}`,
    selected: selected?.year === cursor.year && selected.month === month,
    near: !selected && month === cursor.month,
    disabled: isAfter({ year: cursor.year, month, day: 1 }, today),
  }))

  return (
    <div
      id={id}
      role="dialog"
      aria-label={`Choose ${label.toLowerCase()}`}
      className={`amy-pop amy-cal${closing ? " is-closing" : ""}`}
      onKeyDown={onKeyDown}
    >
      <div className="amy-cal-head">
        {view === "days" && (
          <button type="button" className="amy-cal-arrow" aria-label="Previous month" disabled={atEarliest} onClick={() => step(-1)}>
            <Chevron dir="left" />
          </button>
        )}
        <button
          type="button"
          className="amy-cal-caption"
          aria-label={view === "years" ? "Back to the month" : `${MONTHS[cursor.month]} ${cursor.year}, choose a year`}
          onClick={() => setView(view === "years" ? "days" : "years")}
        >
          {view === "years" ? "Choose a year" : view === "months" ? `${cursor.year}` : `${MONTHS[cursor.month]} ${cursor.year}`}
          <span className={`amy-cal-caret${view === "years" ? " is-up" : ""}`}>
            <Chevron dir="down" />
          </span>
        </button>
        {view === "days" && (
          <button type="button" className="amy-cal-arrow" aria-label="Next month" disabled={atLatest} onClick={() => step(1)}>
            <Chevron dir="right" />
          </button>
        )}
      </div>

      {view === "years" && (
        <ChoiceGrid
          label="Years"
          className="amy-cal-years"
          choices={yearChoices}
          cols={4}
          startIndex={Math.max(0, years.indexOf(cursor.year))}
          onPick={(i) => {
            setCursor((c) => shift(c, years[i], c.month, today))
            setView("months")
          }}
        />
      )}

      {view === "months" && (
        <ChoiceGrid
          label={`Months of ${cursor.year}`}
          className="amy-cal-months"
          choices={monthChoices}
          cols={3}
          startIndex={cursor.month}
          onPick={(month) => {
            setCursor((c) => shift(c, c.year, month, today))
            setFocusCursor(true)
            setView("days")
          }}
        />
      )}

      {view === "days" && (
        <CalendarDays
          cursor={cursor}
          selected={selected}
          today={today}
          focusCursor={focusCursor}
          onCursor={(next) => {
            setFocusCursor(true)
            setCursor(next)
          }}
          onPick={(day) => onPick(toIso(day))}
        />
      )}
    </div>
  )
}

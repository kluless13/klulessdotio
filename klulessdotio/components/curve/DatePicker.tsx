"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { monthGrid, monthKey, monthOf, monthTitle, shiftMonth, type Month } from "@/lib/curve/calendar"
import { fmtFullDay } from "@/lib/curve/copy/format"
import type { Episode } from "@/lib/curve/types"

type Props = {
  id: string
  label: string
  value: string
  /** The last day that can be picked. */
  max: string
  /** Days with Treasury data, ascending. Every other day is greyed. */
  days: readonly string[]
  episodes: readonly Episode[]
  onPick: (day: string) => void
}

const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"]

function JumpList({ episodes, value, onPick }: Pick<Props, "episodes" | "value" | "onPick">) {
  if (episodes.length === 0) return null
  return (
    <div className="curve-jump">
      <p className="curve-jump-title">Jump to</p>
      <ul aria-label="Jump to">
        {episodes.map((e) => (
          <li key={e.day}>
            <button type="button" aria-pressed={e.day === value} onClick={() => onPick(e.day)}>
              <span>{e.label}</span>
              <span className="curve-num">{fmtFullDay(e.day)}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

type DaysProps = { month: Month; value: string; isOpen: (day: string) => boolean; onPick: (day: string) => void }

function MonthDays({ month, value, isOpen, onPick }: DaysProps) {
  return (
    <>
      {monthGrid(month)
        .flat()
        .map((day, i) =>
          day === null ? (
            <span key={`blank-${i}`} aria-hidden="true" />
          ) : (
            <button
              key={day}
              type="button"
              className="curve-cal-day curve-num"
              aria-label={fmtFullDay(day)}
              aria-pressed={day === value}
              disabled={!isOpen(day)}
              onClick={() => onPick(day)}
            >
              {Number(day.slice(8, 10))}
            </button>
          ),
        )}
    </>
  )
}

/** Moves focus into the calendar: the chosen day, else the first day that can be picked, else the dialog itself. */
function focusDay(box: HTMLDivElement | null) {
  const day =
    box?.querySelector<HTMLButtonElement>('.curve-cal-day[aria-pressed="true"]:not(:disabled)') ??
    box?.querySelector<HTMLButtonElement>(".curve-cal-day:not(:disabled)")
  ;(day ?? box)?.focus()
}

/** A month calendar where only data days up to `max` can be picked, beside a list of episodes to jump to. */
export function DatePicker({ id, label, value, max, days, episodes, onPick }: Props) {
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => focusDay(box.current), [])
  const open = useMemo(() => new Set(days), [days])
  const [month, setMonth] = useState(() => monthOf(value))
  const first = days.length > 0 ? monthKey(monthOf(days[0])) : monthKey(month)
  const canBack = monthKey(shiftMonth(month, -1)) >= first
  const canForward = monthKey(shiftMonth(month, 1)) <= monthKey(monthOf(max))

  return (
    <div id={id} ref={box} className="curve-pop curve-datepicker" role="dialog" aria-label={label} tabIndex={-1}>
      <div className="curve-cal">
        <div className="curve-cal-head">
          <p>{monthTitle(month)}</p>
          <div>
            <button type="button" aria-label="Previous month" disabled={!canBack} onClick={() => setMonth(shiftMonth(month, -1))}>
              ‹
            </button>
            <button type="button" aria-label="Next month" disabled={!canForward} onClick={() => setMonth(shiftMonth(month, 1))}>
              ›
            </button>
          </div>
        </div>
        <div className="curve-cal-grid">
          {WEEKDAYS.map((d) => (
            <span key={d} className="curve-cal-weekday" aria-hidden="true">
              {d}
            </span>
          ))}
          <MonthDays month={month} value={value} isOpen={(day) => open.has(day) && day <= max} onPick={onPick} />
        </div>
      </div>
      <JumpList episodes={episodes} value={value} onPick={onPick} />
      <p className="curve-cal-note">Grey days have no Treasury data: weekends, holidays, and days FRED hasn&apos;t posted yet.</p>
    </div>
  )
}

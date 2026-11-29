"use client"

import { useId, useState } from "react"

export type AlertRow = { day: string; when: string; text: string }

/** How many label changes show before the list folds. Long compare windows (1Y, 5Y) can hold a dozen or more. */
export const ALERTS_SHOWN = 3

/** Label changes inside the compare window, newest first. Folds to the latest few with a toggle for the rest. */
export function AlertList({ rows }: { rows: readonly AlertRow[] }) {
  const [open, setOpen] = useState(false)
  const id = useId()
  if (rows.length === 0) return null
  const hidden = rows.length - ALERTS_SHOWN
  const shown = open || hidden <= 0 ? rows : rows.slice(0, ALERTS_SHOWN)
  return (
    <div className="curve-alerts-wrap">
      <ul id={id} className={`curve-alerts${open ? " is-open" : ""}`}>
        {shown.map((r) => (
          <li key={r.day} className="curve-alert">
            <span className="curve-alert-dot" aria-hidden="true" />
            <span className="curve-alert-day">{r.when}</span>
            <span>{r.text}</span>
          </li>
        ))}
      </ul>
      {hidden > 0 ? (
        <button type="button" className="curve-alerts-more" aria-expanded={open} aria-controls={id} onClick={() => setOpen((v) => !v)}>
          {open ? "Show fewer" : `Show ${hidden} more ${hidden === 1 ? "change" : "changes"}`}
        </button>
      ) : null}
    </div>
  )
}

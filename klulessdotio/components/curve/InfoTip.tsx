"use client"

import { useCallback, useId, useRef, useState, type ReactNode } from "react"
import { useDismiss } from "./useDismiss"
import { useReturnFocus } from "./useReturnFocus"

type Props = { label: string; title: string; children: ReactNode }

/** A small "how to read this" button that opens a note in place. Escape or a click outside closes it and focus returns to the button. */
export function InfoTip({ label, title, children }: Props) {
  const [open, setOpen] = useState(false)
  const id = useId()
  const trigger = useRef<HTMLButtonElement>(null)
  const close = useCallback(() => setOpen(false), [])
  const ref = useDismiss<HTMLDivElement>(open, close)
  useReturnFocus(open, trigger)
  return (
    <div ref={ref} className="curve-infotip">
      <button
        ref={trigger}
        type="button"
        className="curve-infotip-trigger"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="curve-infotip-icon" aria-hidden="true">
          i
        </span>
        {label}
      </button>
      {open ? (
        <div id={id} role="note" aria-label={title} className="curve-infotip-panel">
          <p className="curve-infotip-title">{title}</p>
          {children}
        </div>
      ) : null}
    </div>
  )
}

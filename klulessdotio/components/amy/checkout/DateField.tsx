"use client"

import { useRef, useState, type FocusEvent, type KeyboardEvent } from "react"
import type { Flag } from "./Field"
import { CalendarPopover } from "./CalendarPopover"
import { formatLong } from "./calendar"
import { useOutsidePress, usePresence } from "./usePopover"
import "@/app/amy/styles/checkout-pickers.css"

type DateFieldProps = {
  id: string
  label: string
  value: string
  onValue: (iso: string) => void
  flag?: Flag
  pulse?: boolean
  size?: "md" | "sm"
  placeholder?: string
  /** Draws the field in another form's own style (the reading page's booking ticket); checkout leaves it out */
  skin?: FieldSkin
}

/** Class names for the box, its label, the input and the note under it, when a field sits outside checkout */
export type FieldSkin = { field: string; label: string; input: string; note: string }

/** The field's class names: checkout's own, or the skin's when one is given */
export function fieldClasses(skin: FieldSkin | undefined, size: "md" | "sm", flag: Flag): FieldSkin {
  const tone = flag ? ` is-${flag.tone}` : ""
  if (skin) return { ...skin, input: `${skin.input}${tone}` }
  return {
    field: `amy-field amy-field-${size}`,
    label: `amy-label${flag?.tone === "amber" ? " is-amber" : ""}`,
    input: `amy-input${tone}`,
    note: `amy-field-note${tone}`,
  }
}

function CalendarIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" className="amy-date-icon">
      <rect x="4" y="5" width="16" height="15" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M4 10h16M8.5 3v4M15.5 3v4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

/** A birth date field that opens Amy's own calendar instead of the browser's. Keeps the value as "YYYY-MM-DD". */
export function DateField({
  id,
  label,
  value,
  onValue,
  flag = null,
  pulse = false,
  size = "sm",
  placeholder = "Day, month, year",
  skin,
}: DateFieldProps) {
  const [open, setOpen] = useState(false)
  // A fresh calendar each time it opens, even if the last one is still fading out
  const [session, setSession] = useState(0)
  const { mounted, closing } = usePresence(open)
  const wrapRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const noteId = `${id}-note`
  const popId = `${id}-calendar`
  const shown = formatLong(value)
  const classes = fieldClasses(skin, size, flag)

  const close = (returnFocus: boolean) => {
    setOpen(false)
    if (returnFocus) triggerRef.current?.focus()
  }

  const toggle = () => {
    if (!open) setSession((n) => n + 1)
    setOpen(!open)
  }

  useOutsidePress(wrapRef, open, () => close(false))

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Escape" || !open) return
    event.preventDefault()
    close(true)
  }

  // Tabbing out of the calendar closes it
  const onBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (open && event.relatedTarget && !wrapRef.current?.contains(event.relatedTarget as Node)) close(false)
  }

  return (
    <div className={classes.field}>
      <label id={`${id}-label`} htmlFor={id} className={classes.label}>
        {label}
      </label>
      <div className="amy-pick" ref={wrapRef} onBlur={onBlur} onKeyDown={onKeyDown}>
        <button
          ref={triggerRef}
          id={id}
          type="button"
          className={`${classes.input} amy-pick-trigger${pulse ? " is-pulse" : ""}${open ? " is-open" : ""}`}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls={mounted ? popId : undefined}
          aria-labelledby={`${id}-label ${id}-value`}
          aria-invalid={flag ? true : undefined}
          aria-describedby={flag?.text ? noteId : undefined}
          onClick={toggle}
        >
          <span id={`${id}-value`} className={shown ? "amy-pick-value" : "amy-pick-placeholder"}>
            {shown || placeholder}
          </span>
          <CalendarIcon />
        </button>
        {mounted && (
          <CalendarPopover
            key={session}
            id={popId}
            label={label}
            value={value}
            closing={closing}
            onPick={(iso) => {
              onValue(iso)
              close(true)
            }}
            onClose={close}
          />
        )}
      </div>
      {flag?.text && (
        <p id={noteId} className={classes.note}>
          {flag.text}
        </p>
      )}
    </div>
  )
}

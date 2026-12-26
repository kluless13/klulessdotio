"use client"

import type { InputHTMLAttributes } from "react"

export type Flag = { tone: "amber" | "rose"; text: string } | null

type FieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "onChange" | "value" | "size"> & {
  id: string
  label: string
  value: string
  onValue: (value: string) => void
  /** Amber when something is needed, rose when it's wrong. The text sits under the field. */
  flag?: Flag
  size?: "md" | "sm"
  pulse?: boolean
}

/** A labelled text field in the checkout's ink style */
export function Field({ id, label, value, onValue, flag = null, size = "md", pulse = false, className = "", ...rest }: FieldProps) {
  const noteId = `${id}-note`
  return (
    <div className={`amy-field amy-field-${size} ${className}`}>
      <label htmlFor={id} className={`amy-label${flag?.tone === "amber" ? " is-amber" : ""}`}>
        {label}
      </label>
      <input
        id={id}
        className={`amy-input${flag ? ` is-${flag.tone}` : ""}${pulse ? " is-pulse" : ""}`}
        value={value}
        onChange={(event) => onValue(event.target.value)}
        aria-invalid={flag ? true : undefined}
        aria-describedby={flag?.text ? noteId : undefined}
        {...rest}
      />
      {flag?.text && (
        <p id={noteId} className={`amy-field-note is-${flag.tone}`}>
          {flag.text}
        </p>
      )}
    </div>
  )
}

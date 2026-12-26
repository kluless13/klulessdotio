import type { ChangeEvent, ReactNode, Ref } from "react"

type FieldProps = {
  id: string
  label: string
  value: string
  placeholder: string
  error?: string
  onChange: (value: string) => void
  inputRef?: Ref<HTMLInputElement>
  type?: "text" | "email"
  autoComplete?: string
  inputMode?: "text" | "numeric" | "email"
  disabled?: boolean
  /** Sits on the label's line, at the right */
  aside?: ReactNode
}

/** One labelled box on the booking form. The error sits under the box in rose, and the box gets a rose edge. */
export function Field({
  id,
  label,
  value,
  placeholder,
  error,
  onChange,
  inputRef,
  type = "text",
  autoComplete,
  inputMode,
  disabled,
  aside,
}: FieldProps) {
  const errorId = `${id}-error`
  return (
    <div className="rh-field">
      <div className="rh-label-row">
        <label htmlFor={id} className="rh-label">
          {label}
        </label>
        {aside}
      </div>
      <input
        ref={inputRef}
        id={id}
        name={id}
        type={type}
        className="rh-input"
        value={value}
        placeholder={placeholder}
        autoComplete={autoComplete}
        inputMode={inputMode}
        disabled={disabled}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        onChange={(event: ChangeEvent<HTMLInputElement>) => onChange(event.target.value)}
      />
      {error && (
        <p id={errorId} className="rh-error">
          {error}
        </p>
      )}
    </div>
  )
}

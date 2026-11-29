"use client"

import { useEffect, useRef, useState, type FormEvent, type Ref } from "react"
import { validateRange } from "@/lib/curve/front/validate"
import { monthsBetween, type DayRange } from "@/lib/curve/front/window"
import type { Episode } from "@/lib/curve/types"

type Props = {
  id: string
  value: DayRange
  /** First and last days of 2Y history: the range must sit inside them. */
  first: string
  last: string
  asof: string
  episodes: readonly Episode[]
  onApply: (range: DayRange) => void
}

function Field({ label, value, min, max, onChange, inputRef }: { label: string; value: string; min: string; max: string; onChange: (v: string) => void; inputRef?: Ref<HTMLInputElement> }) {
  return (
    <label className="curve-range-field">
      <span>{label}</span>
      <input ref={inputRef} type="date" className="curve-num" value={value} min={min} max={max} onChange={(e) => onChange(e.target.value)} />
    </label>
  )
}

function Pills({ episodes, from, onPick }: { episodes: readonly Episode[]; from: string; onPick: (day: string) => void }) {
  if (episodes.length === 0) return null
  return (
    <div className="curve-range-pills">
      <p>Start at a Fed move</p>
      <div>
        {episodes.map((e) => (
          <button key={e.day} type="button" className="curve-range-pill" aria-pressed={e.day === from} onClick={() => onPick(e.day)}>
            {e.label}
          </button>
        ))}
      </div>
    </div>
  )
}

/** The custom range popover for the 2Y chart: from and to days, episode pills, one plain error line. */
export function CustomRange({ id, value, first, last, asof, episodes, onApply }: Props) {
  const [from, setFrom] = useState(value.from)
  const [to, setTo] = useState(value.to)
  const [error, setError] = useState<string | null>(null)
  const fromRef = useRef<HTMLInputElement>(null)
  useEffect(() => fromRef.current?.focus(), [])

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const problem = validateRange(from, to, first, last)
    setError(problem)
    if (!problem) onApply({ from, to })
  }
  const pick = (day: string) => {
    setFrom(day)
    setTo(asof)
    setError(null)
  }
  const valid = validateRange(from, to, first, last) === null

  return (
    <form id={id} className="curve-pop curve-range-pop" role="dialog" aria-label="Custom range" onSubmit={submit} noValidate>
      <div className="curve-range-head">
        <p>Custom range</p>
        <span>for this chart only</span>
      </div>
      <div className="curve-range-fields">
        <Field label="From" value={from} min={first} max={last} onChange={setFrom} inputRef={fromRef} />
        <Field label="To" value={to} min={first} max={last} onChange={setTo} />
      </div>
      <Pills episodes={episodes} from={from} onPick={pick} />
      {error ? (
        <p className="curve-range-error" role="alert">
          {error}
        </p>
      ) : valid ? (
        <p className="curve-range-note">
          The chart redraws over <span className="curve-num">{monthsBetween(from, to)}</span> months, with every Fed move marked. The page&apos;s as-of date doesn&apos;t change.
        </p>
      ) : null}
      <button type="submit" className="curve-range-show">
        Show range
      </button>
    </form>
  )
}

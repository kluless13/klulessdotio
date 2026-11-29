"use client"

import { useState, type FormEvent, type KeyboardEvent } from "react"
import { splitPreview } from "@/lib/curve/blockView"
import type { Block } from "@/lib/curve/math"
import { CUT_RANGE, parseTenor, sameYears, tenorLabel, TENOR_CUTS } from "@/lib/curve/tenor"
import type { Curve } from "@/lib/curve/types"

type Props = {
  curve: Curve
  /** The chips the new cut joins, without the 30Y end. */
  base: readonly number[]
  onAdd: (years: number) => void
  onClose: () => void
  /** Reports the cut being previewed, for the chart's guide line. */
  onPreview: (years: number | null) => void
}

const LAST = 30
export const ADD_CUT_ID = "curve-addcut"
const SUGGEST = TENOR_CUTS.filter((t) => t > 1 / 12 && t < LAST)

type Check = { years: number | null; error: string | null }

function check(text: string, base: readonly number[]): Check {
  if (text.trim() === "") return { years: null, error: null }
  const parsed = parseTenor(text)
  if (!parsed.ok) return { years: null, error: parsed.error }
  if (base.some((c) => sameYears(c, parsed.years))) return { years: null, error: `${tenorLabel(parsed.years)} is already a cut.` }
  return { years: parsed.years, error: null }
}

type FieldProps = { text: string; error: string | null; onType: (value: string) => void }

function TenorField({ text, error, onType }: FieldProps) {
  return (
    <>
      <label className="curve-addcut-field">
        <input
          className="curve-num"
          aria-label="Tenor"
          aria-invalid={error !== null}
          aria-describedby={error ? "curve-addcut-error" : undefined}
          value={text}
          onChange={(e) => onType(e.target.value)}
          maxLength={12}
          autoComplete="off"
          autoFocus
        />
        <span aria-hidden="true">years</span>
      </label>
      {error && (
        <p className="curve-addcut-error" id="curve-addcut-error" role="alert">
          {error}
        </p>
      )}
    </>
  )
}

function Preview({ split, parts }: { split: Block; parts: readonly Block[] }) {
  return (
    <div className={`curve-preview curve-preview--${split.segment}`}>
      <p>{`Splits ${split.name} into`}</p>
      <div className="curve-preview-parts">
        {parts.map((b) => (
          <span key={b.name} className="curve-num">{`${b.name} ${b.rate.toFixed(2)}%`}</span>
        ))}
      </div>
    </div>
  )
}

/** Picks a new cut: type any tenor from 1M to 29Y or tap a suggestion, and see the two blocks it makes. */
export function AddCut({ curve, base, onAdd, onClose, onPreview }: Props) {
  const [text, setText] = useState("")
  const { years, error } = check(text, base)
  const preview = years === null ? null : splitPreview(curve, [...base, LAST], years)
  const suggestions = SUGGEST.filter((t) => !base.some((c) => sameYears(c, t)))

  const type = (value: string) => {
    setText(value)
    onPreview(check(value, base).years)
  }
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (years !== null) onAdd(years)
  }
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape") onClose()
  }

  return (
    <section id={ADD_CUT_ID} className="curve-panel curve-pop curve-addcut" role="dialog" aria-label="Add a cut" onKeyDown={onKey}>
      <form onSubmit={submit}>
        <p className="curve-addcut-title">
          Add a cut <span>{`· any tenor from ${CUT_RANGE}`}</span>
        </p>
        <TenorField text={text} error={error} onType={type} />
        <div className="curve-addcut-suggest">
          {suggestions.map((t) => (
            <button
              key={t}
              type="button"
              className="curve-num"
              aria-pressed={years !== null && sameYears(years, t)}
              onClick={() => type(String(Number(t.toFixed(4))))}
            >
              {tenorLabel(t)}
            </button>
          ))}
        </div>
        {preview && <Preview split={preview.split} parts={preview.parts} />}
        <button type="submit" className="curve-primary" disabled={years === null}>
          Add cut
        </button>
      </form>
    </section>
  )
}

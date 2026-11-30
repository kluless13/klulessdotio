"use client"

import { useId, useState } from "react"
import { anyForward } from "@/lib/curve/blockView"
import { tenorLabel } from "@/lib/curve/tenor"
import type { Curve } from "@/lib/curve/types"
import { Num } from "./Num"

const LAST = 30
const MONTHS = [1 / 12, 0.25, 0.5]
const YEARS = Array.from({ length: LAST - 1 }, (_, i) => i + 1)
const STARTS: readonly number[] = [...MONTHS, ...YEARS]
const LENGTHS: readonly number[] = [...MONTHS, ...YEARS, LAST]
const QUICK: readonly [number, number][] = [
  [1, 1],
  [5, 5],
  [10, 10],
  [20, 10],
]

const optionValue = (years: number) => String(Number(years.toFixed(4)))

// Only values the menus offer are taken; anything else keeps the current pick.
function pick(raw: string, allowed: readonly number[]): number | null {
  return allowed.find((v) => optionValue(v) === raw) ?? null
}

type MenuProps = { label: string; value: number; options: readonly number[]; onPick: (years: number) => void }

function Menu({ label, value, options, onPick }: MenuProps) {
  const id = useId()
  return (
    <span className="curve-select">
      <label htmlFor={id} className="curve-visually-hidden">
        {label}
      </label>
      <select
        id={id}
        className="curve-num"
        value={optionValue(value)}
        onChange={(e) => {
          const years = pick(e.target.value, options)
          if (years !== null) onPick(years)
        }}
      >
        {options.map((o) => (
          <option key={o} value={optionValue(o)}>
            {tenorLabel(o)}
          </option>
        ))}
      </select>
    </span>
  )
}

/** Any forward on the curve: pick where it starts and how long it lasts. */
export function AnyForward({ curve }: { curve: Curve }) {
  const [start, setStart] = useState(2)
  const [length, setLength] = useState(3)
  const lengths = LENGTHS.filter((l) => start + l <= LAST + 1e-9)
  const fitted = Math.min(length, LAST - start)
  const result = anyForward(curve, start, fitted)
  const choose = (s: number, l: number) => {
    setStart(s)
    setLength(Math.min(l, LAST - s))
  }

  return (
    <section className="curve-card curve-anyfwd" aria-labelledby="curve-anyfwd-title">
      <h2 id="curve-anyfwd-title">Any forward</h2>
      <div className="curve-anyfwd-inputs">
        <span aria-hidden="true">Starting in</span>
        <Menu label="Starting in" value={start} options={STARTS} onPick={(s) => choose(s, length)} />
        <span aria-hidden="true">for</span>
        <Menu label="Lasting" value={fitted} options={lengths} onPick={(l) => choose(start, l)} />
      </div>
      <div className="curve-anyfwd-result" aria-live="polite">
        <span className="curve-anyfwd-name">{result.name}</span>
        <span className="curve-anyfwd-rate">
          <Num value={result.rate} format="pct" />
        </span>
      </div>
      <div className="curve-anyfwd-quick">
        {QUICK.map(([s, l]) => {
          const q = anyForward(curve, s, l)
          return (
            <button key={q.name} type="button" className="curve-num" onClick={() => choose(s, l)}>
              {`${q.name} ${q.rate.toFixed(2)}`}
            </button>
          )
        })}
      </div>
    </section>
  )
}

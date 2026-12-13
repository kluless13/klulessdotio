"use client"

import { useState } from "react"
import { mod } from "@/lib/bitcoin/modular"
import { clockXY } from "@/lib/bitcoin/polar"

const M = 13
const SIZE = 260
const C = SIZE / 2
const HOURS = Array.from({ length: M }, (_, h) => h)

type Op = "plus" | "times"

/** An arc around the clock from hour `from`, `span` hours clockwise (at most one full turn). */
function arcPath(from: number, span: number, r: number): string {
  if (span <= 0) return ""
  if (span >= M) return `M ${C} ${C - r} A ${r} ${r} 0 1 1 ${C - 0.01} ${C - r}`
  const start = clockXY(from, M, SIZE, r)
  const end = clockXY(from + span, M, SIZE, r)
  const large = span > M / 2 ? 1 : 0
  return `M ${start.cx} ${start.cy} A ${r} ${r} 0 ${large} 1 ${end.cx} ${end.cy}`
}

function describe(a: number, b: number, op: Op): string {
  const result = op === "plus" ? mod(a + b, M) : mod(a * b, M)
  const raw = op === "plus" ? a + b : a * b
  const sign = op === "plus" ? "+" : "×"
  if (raw < M) return `${a} ${sign} ${b} = ${raw}, which stays under 13.`
  const laps = Math.floor(raw / M)
  return `${a} ${sign} ${b} = ${raw}, which is ${result} on a 13-hour clock: ${laps} ${laps === 1 ? "lap" : "laps"}, then ${result} more.`
}

function Stepper({ name, value, onChange }: { name: "a" | "b"; value: number; onChange: (v: number) => void }) {
  return (
    <div className="bq-pill">
      <span className="bq-small">{name}</span>
      <span className="bq-num bq-pill-value">{value}</span>
      <button type="button" className="bq-round" aria-label={`Decrease ${name}`} onClick={() => onChange(mod(value - 1, M))}>
        −
      </button>
      <button type="button" className="bq-round" aria-label={`Increase ${name}`} onClick={() => onChange(mod(value + 1, M))}>
        +
      </button>
    </div>
  )
}

/** Clock arithmetic on 13 hours: pick a and b, add or multiply, and see where the hand lands. */
export function ClockFigure({ initialA = 9, initialB = 7 }: { initialA?: number; initialB?: number }) {
  const [a, setA] = useState(initialA)
  const [b, setB] = useState(initialB)
  const [op, setOp] = useState<Op>("plus")
  const result = op === "plus" ? mod(a + b, M) : mod(a * b, M)
  const sign = op === "plus" ? "+" : "×"
  const end = clockXY(result, M, SIZE, 96)
  const bPath = op === "plus" ? arcPath(a, b, 84) : arcPath(0, b === 0 ? 0 : Math.min(a * b, M), 84)

  return (
    <div className="bq-clock">
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="bq-figure bq-clock-figure" role="img" aria-label={`Clock arithmetic: ${a} ${sign} ${b} = ${result} mod 13`}>
        <circle cx={C} cy={C} r={96} className="bq-clock-face" />
        {HOURS.map((h) => {
          const dot = clockXY(h, M, SIZE, 96)
          const label = clockXY(h, M, SIZE, 116)
          return (
            <g key={h}>
              <circle cx={dot.cx} cy={dot.cy} r={2.5} className="bq-clock-tick" />
              <text x={label.cx} y={label.cy} className="bq-tick-label">
                {h}
              </text>
            </g>
          )
        })}
        {a > 0 ? <path d={arcPath(0, a, 96)} className="bq-arc-a" data-arc="a" /> : null}
        {bPath ? <path d={bPath} className="bq-arc-b" data-arc="b" /> : null}
        <circle cx={end.cx} cy={end.cy} r={6} className="bq-clock-result" />
        <text x={C} y={C - 2} className="bq-centre bq-num" data-testid="clock-sum">
          {`${a} ${sign} ${b} = ${result}`}
        </text>
        <text x={C} y={C + 18} className="bq-centre-small">
          mod 13
        </text>
      </svg>
      <p className="bq-sr" role="status" aria-live="polite">
        {describe(a, b, op)}
      </p>
      <div className="bq-controls">
        <Stepper name="a" value={a} onChange={setA} />
        <Stepper name="b" value={b} onChange={setB} />
        <div className="bq-pill bq-toggle">
          <button type="button" className="bq-round" aria-label="Plus" aria-pressed={op === "plus"} onClick={() => setOp("plus")}>
            +
          </button>
          <button type="button" className="bq-round" aria-label="Times" aria-pressed={op === "times"} onClick={() => setOp("times")}>
            ×
          </button>
        </div>
      </div>
    </div>
  )
}

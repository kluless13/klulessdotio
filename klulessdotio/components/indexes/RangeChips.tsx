"use client"

import { useRouter } from "next/navigation"
import { useCallback, useId, useRef, useState } from "react"
import { useDismiss } from "@/components/curve/useDismiss"
import { useReturnFocus } from "@/components/curve/useReturnFocus"
import { monthLabel } from "@/lib/indexes/headline"
import { defaultPreset, parseRange, rangeQuery, type Pill, type Preset, type Range } from "@/lib/indexes/range"

type Props = { slug: string; range: Range; presets: readonly Preset[]; pills: readonly Pill[]; first: string; last: string }

const LABELS: Record<Preset, string> = { "5y": "5Y", "10y": "10Y", "20y": "20Y", all: "All" }

/** 5Y, 10Y, 20Y, All and Custom. Custom opens two month fields and "Jump to" shortcuts for the big recessions. */
export function RangeChips({ slug, range, presets, pills, first, last }: Props) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [from, setFrom] = useState(range.from)
  const [to, setTo] = useState(range.to)
  const [error, setError] = useState<string | null>(null)
  const id = useId()
  const trigger = useRef<HTMLButtonElement>(null)
  const close = useCallback(() => setOpen(false), [])
  const ref = useDismiss<HTMLDivElement>(open, close)
  useReturnFocus(open, trigger)

  const go = (next: Range) => {
    router.push(`/indexes/${slug}${rangeQuery(next, defaultPreset(first, last))}`, { scroll: false })
    setOpen(false)
  }
  // Opening starts from the range on screen, not whatever was typed last time.
  const toggle = () => {
    if (!open) {
      setFrom(range.from)
      setTo(range.to)
      setError(null)
    }
    setOpen(!open)
  }
  const pickPreset = (preset: Preset) => go(parseRange({ range: preset }, first, last))
  const tryCustom = (f: string, t: string) => {
    const next = parseRange({ range: "custom", from: f, to: t }, first, last)
    if (next.preset !== "custom") {
      setError(`Pick two months at least a year apart, between ${monthLabel(first)} and ${monthLabel(last)}.`)
      return
    }
    setError(null)
    go(next)
  }

  return (
    <div className="ix-range" ref={ref}>
      <div className="ix-chips" role="group" aria-label="Timeframe">
        {presets.map((p) => (
          <button key={p} type="button" className="ix-chip" aria-pressed={range.preset === p} onClick={() => pickPreset(p)}>
            {LABELS[p]}
          </button>
        ))}
        <button
          ref={trigger}
          type="button"
          className="ix-chip"
          aria-pressed={range.preset === "custom"}
          aria-expanded={open}
          aria-controls={open ? id : undefined}
          onClick={toggle}
        >
          Custom
        </button>
      </div>
      {open ? (
        <div id={id} role="dialog" aria-label="Custom timeframe" className="ix-pop">
          <div className="ix-pop-fields">
            <label>
              <span>From</span>
              {/* Focus moves into the popover the visitor just opened. */}
              <input type="month" value={from} min={first} max={last} onChange={(e) => setFrom(e.target.value)} autoFocus />
            </label>
            <label>
              <span>To</span>
              <input type="month" value={to} min={first} max={last} onChange={(e) => setTo(e.target.value)} />
            </label>
            <button type="button" className="ix-pop-go" onClick={() => tryCustom(from, to)}>
              Show
            </button>
          </div>
          {pills.length > 0 ? (
            <div className="ix-pop-pills">
              <span>Jump to</span>
              {pills.map((p) => (
                <button key={p.label} type="button" className="ix-pill" onClick={() => tryCustom(p.from, p.to)}>
                  {p.label}
                </button>
              ))}
            </div>
          ) : null}
          {error ? (
            <p role="alert" className="ix-pop-error">
              {error}
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}

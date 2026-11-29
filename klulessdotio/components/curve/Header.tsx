"use client"

import { useEffect, useRef, useState, type RefObject } from "react"
import { fmtFullDay } from "@/lib/curve/copy/format"
import { addDays } from "@/lib/curve/dates"
import type { CurveSnapshot, Vs } from "@/lib/curve/types"
import { DatePicker } from "./DatePicker"
import { useReturnFocus } from "./useReturnFocus"

type Props = {
  snapshot: CurveSnapshot
  caption: string
  asof: string
  vs: Vs
  onNavigate: (next: { asof?: string; vs?: Vs }) => void
}

type Open = "asof" | "vs" | null

const ASOF_ID = "curve-asof-picker"
const VS_ID = "curve-vs-picker"

const TIMEFRAMES: readonly { id: Exclude<Vs, { date: string }>; label: string }[] = [
  { id: "1w", label: "1W" },
  { id: "1m", label: "1M" },
  { id: "3m", label: "3M" },
  { id: "ytd", label: "YTD" },
  { id: "1y", label: "1Y" },
  { id: "5y", label: "5Y" },
]

function Chevron({ up }: { up: boolean }) {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
      <path d={up ? "M18 15l-6-6-6 6" : "M6 9l6 6 6-6"} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/** Closes the open popover on a click outside the returned ref or on Escape. */
function useDismiss(open: Open, setOpen: (next: Open) => void) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(null)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null)
    }
    document.addEventListener("mousedown", onDown)
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("mousedown", onDown)
      document.removeEventListener("keydown", onKey)
    }
  }, [open, setOpen])
  return ref
}

type TimeframeProps = {
  vs: Vs
  picking: boolean
  pickRef: RefObject<HTMLButtonElement>
  onPick: (vs: Vs) => void
  onPickDate: () => void
}

function Timeframes({ vs, picking, pickRef, onPick, onPickDate }: TimeframeProps) {
  return (
    <div className="curve-segmented" role="group" aria-label="Compare with">
      {TIMEFRAMES.map((t) => (
        <button key={t.id} type="button" className="curve-segment" aria-pressed={vs === t.id} onClick={() => onPick(t.id)}>
          {t.label}
        </button>
      ))}
      <button
        ref={pickRef}
        type="button"
        className="curve-segment"
        aria-pressed={typeof vs === "object"}
        aria-haspopup="dialog"
        aria-expanded={picking}
        aria-controls={picking ? VS_ID : undefined}
        onClick={onPickDate}
      >
        Pick a date
      </button>
    </div>
  )
}

/** Which popover is open, closing it on Escape or an outside click and handing focus back to the button that opened it. */
function usePopovers() {
  const [open, setOpen] = useState<Open>(null)
  const ref = useDismiss(open, setOpen)
  const asofButton = useRef<HTMLButtonElement>(null)
  const vsButton = useRef<HTMLButtonElement>(null)
  useReturnFocus(open === "asof", asofButton)
  useReturnFocus(open === "vs", vsButton)
  return { open, setOpen, ref, asofButton, vsButton }
}

type AsOfProps = { asof: string; open: boolean; buttonRef: RefObject<HTMLButtonElement>; onToggle: () => void }

function AsOfButton({ asof, open, buttonRef, onToggle }: AsOfProps) {
  return (
    <button
      ref={buttonRef}
      type="button"
      className="curve-asof"
      aria-haspopup="dialog"
      aria-expanded={open}
      aria-controls={open ? ASOF_ID : undefined}
      onClick={onToggle}
    >
      <span className="curve-asof-label">As of</span>
      <span className="curve-num">{fmtFullDay(asof)}</span>
      <Chevron up={open} />
    </button>
  )
}

/** Title, the as-of day, the compare window and the caption that says what the dashed lines are. */
export function Header({ snapshot, caption, asof, vs, onNavigate }: Props) {
  const { open, setOpen, ref, asofButton, vsButton } = usePopovers()
  const picked = typeof vs === "object"
  const go = (next: { asof?: string; vs?: Vs }) => {
    setOpen(null)
    onNavigate(next)
  }
  const toggle = (which: Exclude<Open, null>) => setOpen(open === which ? null : which)
  const vsMax = addDays(asof, -1)

  return (
    <header className="curve-header">
      <div className="curve-title">
        <h1>Curve blocks</h1>
        <p>The Treasury curve as a chain of forward rates. Pick a date and see what each block is pricing.</p>
      </div>
      <div className="curve-dates" ref={ref}>
        <div className="curve-dates-row">
          <AsOfButton asof={asof} open={open === "asof"} buttonRef={asofButton} onToggle={() => toggle("asof")} />
          <Timeframes vs={vs} picking={open === "vs"} pickRef={vsButton} onPick={(t) => go({ vs: t })} onPickDate={() => toggle("vs")} />
        </div>
        {open === "asof" && (
          <DatePicker id={ASOF_ID} label="As-of day" value={asof} max={snapshot.latest} days={snapshot.days} episodes={snapshot.episodes} onPick={(d) => go({ asof: d })} />
        )}
        {open === "vs" && (
          <DatePicker
            id={VS_ID}
            label="Compare date"
            value={picked ? vs.date : snapshot.compare}
            max={vsMax}
            days={snapshot.days}
            episodes={snapshot.episodes.filter((e) => e.day <= vsMax)}
            onPick={(d) => go({ vs: { date: d } })}
          />
        )}
        <p className="curve-caption">
          <svg width="22" height="6" viewBox="0 0 22 6" aria-hidden="true">
            <line x1="1" y1="3" x2="21" y2="3" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 3" />
          </svg>
          {caption}
        </p>
      </div>
    </header>
  )
}

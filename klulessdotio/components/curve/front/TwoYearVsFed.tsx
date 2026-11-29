"use client"

import { useCallback, useMemo, useRef, useState, type RefObject } from "react"
import type { CurveCopy } from "@/lib/curve/copy"
import { chartNotes } from "@/lib/curve/front/annotations"
import { rangeChange } from "@/lib/curve/front/pricing"
import { feWindow, movesIn, sliceWindow, type DayRange } from "@/lib/curve/front/window"
import type { Fe } from "@/lib/curve/query"
import type { CurveSnapshot } from "@/lib/curve/types"
import { useDismiss } from "../useDismiss"
import { useReturnFocus } from "../useReturnFocus"
import { CustomRange } from "./CustomRange"
import { CardHead } from "./parts"
import { PricingPanel } from "./PricingPanel"
import { TwoYearChart } from "./TwoYearChart"

type Props = { snapshot: CurveSnapshot; copy: CurveCopy; fe: Fe; onFe: (fe: Fe) => void }

const POP_ID = "curve-fe-range"
const RANGES: readonly { id: Exclude<Fe, DayRange>; label: string }[] = [
  { id: "3m", label: "3M" },
  { id: "ytd", label: "YTD" },
  { id: "2y", label: "2Y" },
  { id: "10y", label: "10Y" },
]

type ChipsProps = { fe: Fe; open: boolean; trigger: RefObject<HTMLButtonElement>; onPick: (fe: Fe) => void; onToggle: () => void }

function RangeChips({ fe, open, trigger, onPick, onToggle }: ChipsProps) {
  return (
    <div className="curve-segmented" role="group" aria-label="Chart range">
      {RANGES.map((r) => (
        <button key={r.id} type="button" className="curve-segment" aria-label={`${r.label} range`} aria-pressed={fe === r.id} onClick={() => onPick(r.id)}>
          {r.label}
        </button>
      ))}
      <button
        ref={trigger}
        type="button"
        className="curve-segment"
        aria-label="Custom range"
        aria-pressed={typeof fe === "object"}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? POP_ID : undefined}
        onClick={onToggle}
      >
        Custom
      </button>
    </div>
  )
}

// The chart ends at the as-of day, so only episodes on or before it can start a range.
const pastEpisodes = (snapshot: CurveSnapshot) => snapshot.episodes.filter((e) => e.day <= snapshot.asof)

function JumpRow({ snapshot, fe, onFe }: Pick<Props, "snapshot" | "fe" | "onFe">) {
  const episodes = pastEpisodes(snapshot)
  if (episodes.length === 0) return null
  const from = typeof fe === "object" ? fe.from : null
  return (
    <div className="curve-front-jump" role="group" aria-label="Start the chart at a Fed move">
      <p>Jump to</p>
      {episodes.map((e) => (
        <button key={e.day} type="button" className="curve-jump-pill" aria-pressed={e.day === from} onClick={() => onFe({ from: e.day, to: snapshot.asof })}>
          {e.label}
        </button>
      ))}
    </div>
  )
}

/** The window's 2Y, Fed range and notes. */
function useWindowData(snapshot: CurveSnapshot, fe: Fe) {
  return useMemo(() => {
    const w = feWindow(fe, snapshot.asof)
    const twoY = sliceWindow(snapshot.history.twoY, w)
    const upper = sliceWindow(snapshot.history.fedUpper, w)
    const lower = sliceWindow(snapshot.history.fedLower, w)
    const notes = chartNotes(twoY, movesIn(snapshot.moves, w), snapshot.asof)
    return { w, twoY, upper, lower, notes, change: rangeChange(twoY, upper, lower) }
  }, [snapshot, fe])
}

/** The 2Y against the Fed over a chosen range, with what the curve prices beside it. */
export function TwoYearVsFed({ snapshot, copy, fe, onFe }: Props) {
  const [open, setOpen] = useState(false)
  const close = useCallback(() => setOpen(false), [])
  const ref = useDismiss<HTMLDivElement>(open, close)
  const trigger = useRef<HTMLButtonElement>(null)
  useReturnFocus(open, trigger)
  const data = useWindowData(snapshot, fe)
  const history = snapshot.history.twoY
  if (history.length === 0) return null
  const key = typeof fe === "object" ? `${fe.from}..${fe.to}` : fe
  const pick = (next: Fe) => {
    setOpen(false)
    onFe(next)
  }

  return (
    <section className="curve-card curve-front-card" aria-label="2Y vs the Fed">
      <CardHead eyebrow="Front end" title="2Y vs the Fed" sub="The 2Y prices the Fed's path before the Fed moves.">
        <div className="curve-range" ref={ref}>
          <RangeChips fe={fe} open={open} trigger={trigger} onPick={pick} onToggle={() => setOpen(!open)} />
          {open ? (
            <CustomRange id={POP_ID} value={data.w} first={history[0][0]} last={snapshot.asof} asof={snapshot.asof} episodes={pastEpisodes(snapshot)} onApply={pick} />
          ) : null}
        </div>
      </CardHead>
      <div className="curve-front-body">
        <div className="curve-front-chart">
          <TwoYearChart twoY={data.twoY} upper={data.upper} lower={data.lower} notes={data.notes} motionKey={key} />
          <ul className="curve-visually-hidden" aria-label="Chart notes">
            {data.notes.map((n) => (
              <li key={`${n.kind}-${n.day}`}>{n.text}</li>
            ))}
          </ul>
        </div>
        <PricingPanel snapshot={snapshot} fedPricing={copy.fedPricing} change={data.change} />
      </div>
      <JumpRow snapshot={snapshot} fe={fe} onFe={pick} />
    </section>
  )
}

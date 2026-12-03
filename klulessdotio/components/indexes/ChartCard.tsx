"use client"

import { useSearchParams } from "next/navigation"
import { Suspense, type ReactNode } from "react"
import { monthLabel } from "@/lib/indexes/headline"
import type { PanelData } from "@/lib/indexes/load"
import { jumpPills, parseRange, presetsFor, type Range } from "@/lib/indexes/range"
import type { Recession } from "@/lib/indexes/recessions"
import { IndexChart } from "./IndexChart"
import { RangeChips } from "./RangeChips"

type Props = {
  slug: string
  label: string
  panels: readonly PanelData[]
  recessions: readonly Recession[]
  first: string
  last: string
  peak?: string | null
  note?: string
  /** Extra controls on the right of the chip row, like the share button. */
  actions?: ReactNode
}

function Body({ range, ...props }: Props & { range: Range }) {
  const { slug, label, panels, recessions, first, last, peak, note, actions } = props
  const notes = [note, ...panels.map((p) => p.panel.note)].filter(Boolean)
  return (
    <>
      <div className="ix-chart-bar">
        <RangeChips slug={slug} range={range} presets={presetsFor(first, last)} pills={jumpPills([...recessions], first, last)} first={first} last={last} />
        <span className="ix-chart-span curve-num">{`${monthLabel(range.from)} to ${monthLabel(range.to)}`}</span>
        {actions ? <div className="ix-chart-actions">{actions}</div> : null}
      </div>
      <IndexChart panels={panels} recessions={recessions} range={range} label={label} peak={peak} />
      {notes.length > 0 ? <p className="ix-chart-note">{notes.join(" ")}</p> : null}
    </>
  )
}

function FromUrl(props: Props) {
  const params = useSearchParams()
  const range = parseRange(
    { range: params?.get("range") ?? undefined, from: params?.get("from") ?? undefined, to: params?.get("to") ?? undefined },
    props.first,
    props.last,
  )
  return <Body {...props} range={range} />
}

/** The chip row and chart. The range lives in the URL, read on the client so the page itself stays cached. */
export function ChartCard(props: Props) {
  return (
    <Suspense fallback={<Body {...props} range={parseRange({}, props.first, props.last)} />}>
      <FromUrl {...props} />
    </Suspense>
  )
}

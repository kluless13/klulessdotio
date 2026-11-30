"use client"

import { SEGMENTS, signalFor, type SegmentInfo } from "@/lib/curve/segments"
import type { Seg } from "@/lib/curve/query"
import type { CurveSnapshot } from "@/lib/curve/types"
import { Num } from "./Num"
import { StretchMeter } from "./StretchMeter"

type Props = { snapshot: CurveSnapshot; seg: Seg; onSelect: (seg: Seg) => void }

function Tab({ info, snapshot, selected, onSelect }: { info: SegmentInfo; snapshot: CurveSnapshot; selected: boolean; onSelect: (seg: Seg) => void }) {
  const signal = signalFor(snapshot, info.seg)
  return (
    <button type="button" className={`curve-tab curve-tab--${info.seg}`} aria-pressed={selected} onClick={() => onSelect(info.seg)}>
      <span className="curve-tab-head">
        <span className="curve-tab-name">
          <span className="curve-swatch" aria-hidden="true" />
          {info.name}
        </span>
        <span className="curve-tab-range">{info.range}</span>
      </span>
      <span className="curve-tab-value">
        {signal ? <Num value={signal.value} format={info.format} /> : <span className="curve-tab-empty">No data</span>}
        {signal ? <span className="curve-tab-caption">{info.tabCaption}</span> : null}
      </span>
      {signal ? <StretchMeter pct={signal.pct} high={info.high} low={info.low} label={signal.label} /> : null}
    </button>
  )
}

/** Front end, Belly and Long end, each with its headline value and where it sits against ten years. */
export function SegmentSwitcher({ snapshot, seg, onSelect }: Props) {
  return (
    <div className="curve-tabs" role="group" aria-label="Segment">
      {SEGMENTS.map((info) => (
        <Tab key={info.seg} info={info} snapshot={snapshot} selected={info.seg === seg} onSelect={onSelect} />
      ))}
    </div>
  )
}

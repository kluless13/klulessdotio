import type { ReactNode } from "react"
import { fmtDay, ordinal } from "@/lib/curve/copy/format"
import { alertText, ruleLine, type SegmentInfo } from "@/lib/curve/segments"
import type { Signal } from "@/lib/curve/types"
import { Num } from "./Num"
import { StretchMeter } from "./StretchMeter"

type Props = { info: SegmentInfo; signal: Signal | null; read: string | null; asof: string; share?: ReactNode }

function Alerts({ info, signal, asof }: { info: SegmentInfo; signal: Signal; asof: string }) {
  if (signal.changes.length === 0) return null
  return (
    <ul className="curve-alerts">
      {[...signal.changes].reverse().map((c) => (
        <li key={c.day} className="curve-alert">
          <span className="curve-alert-dot" aria-hidden="true" />
          <span className="curve-alert-day">{fmtDay(c.day, asof)}</span>
          <span>{alertText(c.to, c.value, c.pct, info.format)}</span>
        </li>
      ))}
    </ul>
  )
}

/** The signal that heads a segment's section: the number, a read, where it sits, and what changed since the compare date. */
export function SignalStrip({ info, signal, read, asof, share }: Props) {
  return (
    <section id={`${info.seg}-signal`} className={`curve-strip curve-strip--${info.seg}`} aria-label={`${info.name} signal`}>
      <div className="curve-strip-main">
        <div className="curve-strip-title">
          <span className="curve-swatch" aria-hidden="true" />
          <h2>{info.name} signal</h2>
          {signal ? <span className="curve-pill">{signal.label}</span> : null}
        </div>
        <div className="curve-strip-value">
          {signal ? <Num value={signal.value} format={info.format} /> : <span className="curve-tab-empty">No data</span>}
          {signal ? <span className="curve-strip-caption">{info.stripCaption}</span> : null}
        </div>
        {read ? <p className="curve-strip-read">{read}</p> : null}
      </div>
      {signal ? (
        <div className="curve-strip-side">
          <div className="curve-strip-pct">
            <span>Where it sits, last 10 years</span>
            <span className="curve-num">{ordinal(Math.round(signal.pct))} percentile</span>
          </div>
          <StretchMeter pct={signal.pct} high={info.high} low={info.low} label={signal.label} />
          <Alerts info={info} signal={signal} asof={asof} />
          <p className="curve-strip-rule">{ruleLine(info)}</p>
        </div>
      ) : null}
      <div className="curve-strip-share" data-slot="share">
        {share}
      </div>
    </section>
  )
}

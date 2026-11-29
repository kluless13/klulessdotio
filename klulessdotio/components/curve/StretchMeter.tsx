import { RULE_ENTER_HIGH, RULE_ENTER_LOW, RULE_LEAVE_HIGH, RULE_LEAVE_LOW } from "@/lib/curve/math"

type Props = { pct: number; high: string; low: string | null; label: string }

const edge = (at: number) => <span key={at} className="curve-meter-edge" style={{ left: `${at}%` }} />

/** A 0 to 100 track: shaded bands where the label is on, edges where it turns on and off, and a marker at the percentile. */
export function StretchMeter({ pct, high, low, label }: Props) {
  return (
    <div className="curve-meter">
      <div className="curve-meter-head">
        <span>vs its 10-year history</span>
        <span className="curve-meter-label">{label}</span>
      </div>
      <div className="curve-meter-track" role="meter" aria-label="Percentile in the last 10 years" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pct)}>
        {low ? <span className="curve-meter-band curve-meter-band--low" style={{ width: `${RULE_ENTER_LOW}%` }} /> : null}
        <span className="curve-meter-band curve-meter-band--high" style={{ left: `${RULE_ENTER_HIGH}%`, width: `${100 - RULE_ENTER_HIGH}%` }} />
        {low ? [RULE_ENTER_LOW, RULE_LEAVE_LOW].map(edge) : null}
        {[RULE_LEAVE_HIGH, RULE_ENTER_HIGH].map(edge)}
        <span className="curve-meter-marker" style={{ left: `${pct}%` }} />
      </div>
      <div className="curve-meter-scale curve-num">
        <span>{low ? low.toLowerCase() : "low"}</span>
        <span>usual</span>
        <span>{high.toLowerCase()}</span>
      </div>
    </div>
  )
}

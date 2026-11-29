import { fmtFullDay } from "@/lib/curve/copy/format"
import { signed, TIMEFRAME_LABELS } from "@/lib/curve/moveView"
import type { Timeframe } from "@/lib/curve/timeframes"
import type { Curve, Vs } from "@/lib/curve/types"
import { MiniCurve } from "./MiniCurve"

type Props = { timeframes: readonly Timeframe[]; now: Curve; asof: string; vs: Vs; onPick: (vs: Vs) => void }

const COUNT_WORDS = ["no", "one", "two", "three", "four", "five", "six"]
const TENORS = ["2Y", "10Y", "30Y"] as const

function nameFor(t: Timeframe): string {
  const nums = TENORS.map((k) => `${k} ${signed(t.changes[k])}`).join(", ")
  return `Compare with ${TIMEFRAME_LABELS[t.vs].ago}: ${t.class.toLowerCase()}, ${nums}`
}

function Tile({ t, now, current, onPick }: { t: Timeframe; now: Curve; current: boolean; onPick: (vs: Vs) => void }) {
  return (
    <button type="button" className="curve-tf-tile" aria-current={current ? "true" : undefined} aria-label={nameFor(t)} onClick={() => onPick(t.vs)}>
      <span className="curve-tf-head">
        <strong>{TIMEFRAME_LABELS[t.vs].short}</strong>
        <span className="curve-num">vs {fmtFullDay(t.day)}</span>
      </span>
      <MiniCurve now={now} then={t.curve} />
      <span className="curve-tf-mid">
        <span className="curve-read-chip">{t.class}</span>
        <span>change, bp</span>
      </span>
      <span className="curve-tf-changes">
        {TENORS.map((k) => (
          <span key={k}>
            <span className="curve-tf-tenor">{k}</span>
            <span className="curve-num">{signed(t.changes[k])}</span>
          </span>
        ))}
      </span>
    </button>
  )
}

/** The same day against six lookbacks. Tapping a tile compares with it. */
export function Timeframes({ timeframes, now, asof, vs, onPick }: Props) {
  if (timeframes.length === 0) return null
  return (
    <section className="curve-card curve-front-card" aria-label="Compare views">
      <div className="curve-card-head curve-front-head">
        <div>
          <h2>{`Same day, ${COUNT_WORDS[timeframes.length] ?? timeframes.length} timeframe${timeframes.length === 1 ? "" : "s"}`}</h2>
        </div>
        <p className="curve-tf-sub">As of {fmtFullDay(asof)} · solid is now, dashed is then · tap one to compare with it</p>
      </div>
      <div className="curve-tf-grid">
        {timeframes.map((t) => (
          <Tile key={t.vs} t={t} now={now} current={vs === t.vs} onPick={onPick} />
        ))}
      </div>
    </section>
  )
}

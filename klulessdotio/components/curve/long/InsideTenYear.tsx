"use client"

import { motion, useReducedMotion } from "framer-motion"
import { useMemo } from "react"
import { movesIn, sliceWindow } from "@/lib/curve/front/window"
import { tpNotes } from "@/lib/curve/long/notes"
import { splitWidths } from "@/lib/curve/long/split"
import { shadeLabel, shadeSpan, tpWindow } from "@/lib/curve/long/window"
import { formatNum } from "@/lib/curve/num"
import type { CurveSnapshot } from "@/lib/curve/types"
import { CURVE_DRAW } from "@/lib/motion"
import { CardHead } from "../front/parts"
import { TpChart } from "./TpChart"

type Props = { snapshot: CurveSnapshot }

const pct = (n: number | null | undefined): string | null => (typeof n === "number" && Number.isFinite(n) ? formatNum(n, "pct") : null)

function Grow({ width, tone }: { width: number; tone: "real" | "breakeven" }) {
  const reduced = useReducedMotion()
  return (
    <motion.span
      className={`curve-split-fill curve-split-fill--${tone}`}
      initial={reduced ? false : { width: 0 }}
      animate={{ width: `${width}%` }}
      transition={CURVE_DRAW}
    />
  )
}

function Split({ snapshot }: Props) {
  const { split } = snapshot.longEnd
  const widths = splitWidths(split)
  const ten = pct(snapshot.longEnd.tenY)
  if (!split || !widths) return null
  return (
    <div className="curve-split">
      {ten ? (
        <p className="curve-split-head">
          <span className="curve-split-total curve-num">{ten}</span> <span>10-year yield, split two ways</span>
        </p>
      ) : null}
      <div className="curve-split-bar" role="img" aria-label={`Real yield ${pct(split.real)} plus breakeven ${pct(split.breakeven)}`}>
        <Grow width={widths.real} tone="real" />
        <Grow width={widths.breakeven} tone="breakeven" />
      </div>
      <div className="curve-split-legend">
        <div className="curve-split-real">
          <p className="curve-split-value curve-num">{pct(split.real)}</p>
          <p>Real yield · growth and real rates</p>
          <p className="curve-split-id curve-num">DFII10</p>
        </div>
        <div className="curve-split-breakeven">
          <p className="curve-split-value curve-num">{pct(split.breakeven)}</p>
          <p>Breakeven · expected inflation</p>
          <p className="curve-split-id curve-num">T10YIE</p>
        </div>
      </div>
    </div>
  )
}

function Facts({ snapshot }: Props) {
  const { termPremium, inflation5y5y } = snapshot.longEnd
  const tp = pct(termPremium?.value)
  const infl = pct(inflation5y5y)
  return (
    <div className="curve-split-facts">
      {tp ? (
        <p className="curve-tp-row">
          <span>Term premium inside it, model estimate</span>
          <span className="curve-num">{tp}</span>
        </p>
      ) : null}
      {infl ? (
        <p className="curve-infl-row">
          <span>Inflation expected for years 5 to 10</span>
          <span className="curve-num">{infl}</span>
        </p>
      ) : null}
    </div>
  )
}

/** The term premium over the window, and the notes for each Fed move inside it. */
function useTpData(snapshot: CurveSnapshot) {
  return useMemo(() => {
    const w = tpWindow(snapshot.compare, snapshot.asof, snapshot.history.tp[0]?.[0] ?? null)
    const notes = tpNotes(movesIn(snapshot.moves, w), snapshot.asof)
    return { tp: sliceWindow(snapshot.history.tp, w), notes: notes.map((n) => n.note), full: notes.map((n) => n.full), shade: shadeSpan(w), shadeText: shadeLabel(snapshot.steepenerRef) }
  }, [snapshot])
}

/** An explainer, not shareable: what the 10Y is made of, and the part that can't be observed. */
export function InsideTenYear({ snapshot }: Props) {
  const data = useTpData(snapshot)
  const latest = pct(snapshot.longEnd.termPremium?.value)
  return (
    <section className="curve-card curve-front-card" aria-label="Inside the 10Y">
      <CardHead tone="long" eyebrow="Long end" title="Inside the 10Y" sub="Growth, inflation and term premium. The third is where the mispricing lives." />
      <div className="curve-long-body">
        <div className="curve-long-left">
          <Split snapshot={snapshot} />
          <Facts snapshot={snapshot} />
        </div>
        <div className="curve-front-chart">
          <div className="curve-belly-chart-head">
            <div>
              <p>10-year term premium</p>
              <p className="curve-split-id curve-num">THREEFYTP10 · Kim-Wright model</p>
            </div>
            {latest ? <p className="curve-num">{latest}</p> : null}
          </div>
          <TpChart tp={data.tp} notes={data.notes} shade={data.shade} shadeText={data.shadeText} />
          <ul className="curve-visually-hidden" aria-label="Chart notes">
            {data.full.map((text, i) => (
              <li key={`${data.notes[i].kind}-${data.notes[i].day}`}>{text}</li>
            ))}
          </ul>
          <p className="curve-front-foot">
            Moves with bond supply, QT or QE, liquidity scares and doubts about US finances. Term premium can&apos;t be observed directly, so this is a model estimate.
          </p>
        </div>
      </div>
    </section>
  )
}

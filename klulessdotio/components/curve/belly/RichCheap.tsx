"use client"

import { motion, useReducedMotion } from "framer-motion"
import { useState } from "react"
import { fmtDay } from "@/lib/curve/copy/format"
import { formulaText } from "@/lib/curve/belly/formula"
import { pullShares } from "@/lib/curve/belly/pull"
import { ideasFor } from "@/lib/curve/belly/ideas"
import { signedInt } from "@/lib/curve/front/expect"
import type { CurveSnapshot } from "@/lib/curve/types"
import { CURVE_DRAW } from "@/lib/motion"
import { CardHead } from "../front/parts"
import { FlyChart } from "./FlyChart"
import { IdeaPanel, IdeaPills } from "./Ideas"

type Props = { snapshot: CurveSnapshot }

function Formula({ text }: { text: string | null }) {
  if (!text) return null
  return (
    <div className="curve-formula">
      <p className="curve-front-label">How it&apos;s worked out</p>
      <p className="curve-num">2 × 5Y − 2Y − 10Y</p>
      <p className="curve-num">{text}</p>
    </div>
  )
}

function Grow({ pct, tone }: { pct: number; tone: "front" | "long" }) {
  const reduced = useReducedMotion()
  return (
    <motion.span
      className={`curve-pull-fill curve-pull-fill--${tone}`}
      initial={reduced ? false : { width: 0 }}
      animate={{ width: `${pct}%` }}
      transition={CURVE_DRAW}
    />
  )
}

function Pull({ snapshot }: Props) {
  const shares = pullShares(snapshot.belly.pull)
  if (!shares) return null
  return (
    <div className="curve-pull">
      <p className="curve-pull-title">Who&apos;s pulling it, since {fmtDay(snapshot.compare, snapshot.asof)}</p>
      <div className="curve-pull-bar" role="img" aria-label={`Front end ${shares.front}%, long end ${shares.long}%`}>
        <Grow pct={shares.front} tone="front" />
        <Grow pct={shares.long} tone="long" />
      </div>
      <div className="curve-pull-legend">
        <p>
          <span className="curve-pull-key curve-pull-key--front" aria-hidden="true" />
          <span className="curve-num">{shares.front}%</span> Front end
        </p>
        <p>
          <span className="curve-num">{shares.long}%</span> Long end
          <span className="curve-pull-key curve-pull-key--long" aria-hidden="true" />
        </p>
      </div>
    </div>
  )
}

/** The belly judged against its wings: the fly over time, how it is worked out, who is pulling it and what to do about it. */
export function RichCheap({ snapshot }: Props) {
  const ideas = ideasFor(snapshot.belly, snapshot.signals.belly, snapshot.asof)
  const [picked, setPicked] = useState("today")
  const idea = ideas.find((i) => i.id === picked) ?? ideas[0]
  const markDay = snapshot.belly.examples.find((e) => `${e.kind}-${e.day}` === idea.id)?.day ?? null
  const fly = snapshot.history.fly
  return (
    <section className="curve-card curve-front-card" aria-label="Rich or cheap vs the ends">
      <CardHead tone="belly" eyebrow="Belly" title="Rich or cheap vs the ends" sub="The belly has no driver of its own, so it's judged against the 2Y and 10Y." />
      <div className="curve-belly-body">
        <div className="curve-front-chart">
          <div className="curve-belly-chart-head">
            <p>2s5s10s butterfly, bp</p>
            {Number.isFinite(snapshot.belly.fly) ? <p className="curve-num">{signedInt(snapshot.belly.fly)}</p> : null}
          </div>
          <FlyChart fly={fly} band={snapshot.belly.band} markDay={markDay} />
          <p className="curve-front-foot">Shaded: the usual range, the 25th to 75th percentile of the last 10 years.</p>
        </div>
        <div className="curve-panel curve-belly-panel">
          <IdeaPills ideas={ideas} selected={idea.id} onPick={setPicked} />
          <IdeaPanel idea={idea} />
          <Formula text={formulaText(snapshot.belly)} />
          <Pull snapshot={snapshot} />
        </div>
      </div>
    </section>
  )
}

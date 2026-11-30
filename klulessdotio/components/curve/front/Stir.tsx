import type { ReactNode } from "react"
import { signedInt } from "@/lib/curve/front/expect"
import { DV01_PER_10M, OIL_SHOCK, oilShock, stirBars, stirRead, todaySide, type OilShock, type StirMonth, type StirRead } from "@/lib/curve/front/stir"
import type { CurveSnapshot } from "@/lib/curve/types"
import { CardHead } from "./parts"
import { StirChart } from "./StirChart"

type Props = { snapshot: CurveSnapshot }

// "1,900" without locale data, so the server and the browser agree.
const thousands = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",")

function Step({ n, title, last, children }: { n: number; title: string; last?: boolean; children: ReactNode }) {
  return (
    <li className="curve-walk-step">
      <span className={`curve-walk-n curve-num${last ? " is-last" : ""}`} aria-hidden="true">
        {n}
      </span>
      <div>
        <p className="curve-walk-title">{title}</p>
        <p className="curve-walk-text">{children}</p>
      </div>
    </li>
  )
}

function Walkthrough({ shock, today }: { shock: OilShock; today: { title: string; text: string } | null }) {
  return (
    <div className="curve-panel curve-walk">
      <div className="curve-walk-head">
        <h3>The trade, oil shock {OIL_SHOCK.from.slice(0, 4)}</h3>
        <span className="curve-num">per $10m</span>
      </div>
      <ol>
        <Step n={1} title="Read what's priced">{shock.entry}</Step>
        <Step n={2} title="Have a view">Oil up, inflation up. No cuts, maybe hikes.</Step>
        <Step n={3} title="Trade it">Sell the 2Y, or sell SOFR futures. About ${thousands(DV01_PER_10M)} per bp.</Step>
        <Step n={4} title="Result" last>
          2Y {signedInt(shock.riseBp)}bp, about <span className="curve-num">{shock.pnl}</span>. The Fed only moved {Math.abs(shock.fedBp)}bp.
        </Step>
      </ol>
      {today ? (
        <div className="curve-walk-today">
          <p className="curve-walk-title">{today.title}</p>
          <p className="curve-walk-text">{today.text}</p>
        </div>
      ) : null}
    </div>
  )
}

function ReadRow({ title, m }: { title: string; m: StirMonth | null }) {
  if (!m) return null
  return (
    <li className="curve-walk-step">
      <div>
        <p className="curve-walk-title">{title}</p>
        <p className="curve-walk-text">
          {m.label}: <span className="curve-num">{signedInt(m.surprise)}bp</span>
        </p>
      </div>
    </li>
  )
}

/** Beside the chart when the walkthrough's year is not in view (an earlier as-of): how to read the bars, from the data. */
function ReadPanel({ read }: { read: StirRead }) {
  return (
    <div className="curve-panel curve-walk">
      <div className="curve-walk-head">
        <h3>How to read it</h3>
      </div>
      <p className="curve-walk-text">
        Each bar is one month. It compares what the 1Y priced for the next year with what the Fed then delivered. A tall bar means the market was
        caught out.
      </p>
      <ul className="curve-walk-list">
        <ReadRow title="Latest month judged" m={read.latest} />
        <ReadRow title="Biggest upside surprise" m={read.biggestUp} />
        <ReadRow title="Biggest downside surprise" m={read.biggestDown} />
      </ul>
    </div>
  )
}

/** What the 1Y priced against what the Fed then delivered, and a fixed walkthrough of one trade. An explainer, so no share. */
export function Stir({ snapshot }: Props) {
  const rows = snapshot.stir
  if (!rows || rows.length === 0) return null
  const shock = oilShock(snapshot)
  const slice = snapshot.expectations?.path.find((p) => p.key === "m6to12")
  const today = shock && slice ? todaySide(slice.vsFed, shock.entryBp) : null
  return (
    <section className="curve-card curve-front-card" aria-label="Priced vs delivered">
      <CardHead eyebrow="Front end · STIR" title="Priced vs delivered" sub="What the 1Y priced for the next year, against what the Fed then did." />
      <div className="curve-front-body">
        <div className="curve-front-chart curve-stir">
          <p className="curve-front-label">Fed surprise, bp · delivered minus priced</p>
          <StirChart bars={stirBars(rows)} />
          <ul className="curve-stir-legend">
            <li>
              <span className="curve-stir-key" aria-hidden="true" />
              Above 0 · Fed did more, selling the 2Y paid
            </li>
            <li>
              <span className="curve-stir-key is-down" aria-hidden="true" />
              Below 0 · Fed did less, buying the 2Y paid
            </li>
          </ul>
        </div>
        {shock ? <Walkthrough shock={shock} today={today} /> : <ReadPanel read={stirRead(rows)} />}
      </div>
    </section>
  )
}

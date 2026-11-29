"use client"

import { useState, type ReactNode } from "react"
import type { CurveCopy } from "@/lib/curve/copy"
import { ordinal } from "@/lib/curve/copy/format"
import { signedInt } from "@/lib/curve/front/expect"
import { formatNum, roundAway } from "@/lib/curve/num"
import type { BillTenor, Bills, CurveSnapshot } from "@/lib/curve/types"
import { CardHead, ShareSlot } from "./parts"
import { SpreadChart } from "./SpreadChart"

type Props = { snapshot: CurveSnapshot; copy: CurveCopy; share?: ReactNode }

const NAMES: Record<BillTenor, string> = { "1M": "1-month", "3M": "3-month", "6M": "6-month", "1Y": "1-year" }

type LadderProps = { ladder: Bills["ladder"]; selected: BillTenor; onSelect: (t: BillTenor) => void }

/** Each row is a button: picking a tenor points the chart beside it at that bill. */
function Ladder({ ladder, selected, onSelect }: LadderProps) {
  return (
    <table className="curve-table curve-ladder">
      <thead>
        <tr>
          <th scope="col">Bill minus SOFR</th>
          <th scope="col">Now</th>
          <th scope="col">History</th>
        </tr>
      </thead>
      <tbody>
        {ladder.map((r) => (
          <tr key={r.tenor} className={r.tenor === selected ? "is-lead" : undefined} onClick={() => onSelect(r.tenor)}>
            <td>
              <button type="button" className="curve-ladder-pick" aria-pressed={r.tenor === selected} onClick={(e) => (e.stopPropagation(), onSelect(r.tenor))}>
                {NAMES[r.tenor]}
              </button>
            </td>
            <td className="curve-num">{signedInt(r.spread)}</td>
            <td className="curve-num">{ordinal(roundAway(r.pct))}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function Rates({ bills }: { bills: Bills }) {
  const rates = [
    ["SOFR", bills.sofr],
    ["EFFR", bills.effr],
    ["IORB", bills.iorb],
  ] as const
  return (
    <p className="curve-rates">
      {rates.map(([name, value]) =>
        value === null || !Number.isFinite(value) ? null : (
          <span key={name} className="curve-rate">
            <span>{name}</span> <span className="curve-num">{formatNum(value, "pct")}</span>
          </span>
        ),
      )}
    </p>
  )
}

/** The bill ladder against SOFR, the 1-month spread over time, and how to read it: a shareable signal. */
export function BillsVsSofr({ snapshot, copy, share }: Props) {
  const bills = snapshot.bills
  if (!bills) return null
  return <BillsCard bills={bills} snapshot={snapshot} copy={copy} share={share} />
}

function BillsCard({ bills, snapshot, copy, share }: Props & { bills: Bills }) {
  const [selected, setSelected] = useState<BillTenor>("1M")
  const lead = bills.ladder.find((r) => r.tenor === selected)
  const points = snapshot.history.billSpreads?.[selected] ?? snapshot.history.billSpread
  return (
    <section id="bills" className="curve-card curve-front-card" aria-label="Bills vs SOFR">
      <CardHead eyebrow="Front end · funding" title="Bills vs SOFR" sub="Urgent borrowing comes through bills. The spread to SOFR shows it first." />
      <div className="curve-front-body curve-bills-body">
        <div className="curve-bills-ladder">
          <Ladder ladder={bills.ladder} selected={selected} onSelect={setSelected} />
          <Rates bills={bills} />
        </div>
        <div className="curve-bills-chart">
          <div className="curve-bills-chart-head">
            <p>{NAMES[selected]} bill minus SOFR, bp</p>
            {lead ? <p className="curve-num">{signedInt(lead.spread)}</p> : null}
          </div>
          <SpreadChart key={selected} points={points} />
        </div>
        <div className="curve-bills-read">
          <p className="curve-front-label">How to read it</p>
          {copy.billsRead ? <p>{copy.billsRead}</p> : null}
          <p>Longer bills also carry expected Fed moves, which is why the 1-month is the cleanest read.</p>
          <p className="curve-front-source">
            Sources: SOFR from the New York Fed via FRED. Bills are FRED constant-maturity yields. Desks use term OIS for longer bills, which isn&apos;t free, so all four compare with overnight SOFR.
          </p>
        </div>
      </div>
      <ShareSlot>{share}</ShareSlot>
    </section>
  )
}

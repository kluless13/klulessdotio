import type { ReactNode } from "react"
import type { CurveCopy } from "@/lib/curve/copy"
import { steepenerRows, type SteepenerRow } from "@/lib/curve/long/steepener"
import type { CurveSnapshot } from "@/lib/curve/types"
import { CardHead, ShareSlot } from "../front/parts"

type Props = { snapshot: CurveSnapshot; copy: CurveCopy; share?: ReactNode }

function WarnIcon() {
  return (
    <svg className="curve-warn-icon" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
      <path d="M8 1.5 15 14H1Z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M8 6v4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="8" cy="12" r="0.9" fill="currentColor" />
    </svg>
  )
}

function Row({ r }: { r: SteepenerRow }) {
  return (
    <tr>
      <td>
        <p className="curve-steep-title">{r.title}</p>
        <p className="curve-steep-dates curve-num">{r.dates}</p>
      </td>
      <td className="curve-num">{r.fed ?? "n/a"}</td>
      <td className="curve-num">{r.threeM}</td>
      <td className="curve-num">{r.thirtyY}</td>
      <td>
        <span className={`curve-read-chip${r.warning ? " is-warning" : ""}`}>
          {r.warning ? <WarnIcon /> : null}
          {r.read}
        </span>
      </td>
    </tr>
  )
}

/** Window changes in the Fed, the 3M bill and the 30Y, now beside the fixed 2024 example. A shareable signal. */
export function SteepenerWatch({ snapshot, copy, share }: Props) {
  const rows = steepenerRows(snapshot, copy)
  if (rows.length === 0) return null
  return (
    <section id="steepener" className="curve-card curve-front-card" aria-label="Steepener watch">
      <CardHead tone="long" eyebrow="Long end · signal" title="Steepener watch" sub="The Fed eases, the 30Y rises anyway. That's the market doubting US finances." />
      <table className="curve-table curve-steep-table">
        <thead>
          <tr>
            <th scope="col">Window</th>
            <th scope="col">Fed, bp</th>
            <th scope="col">3M bill, bp</th>
            <th scope="col">30Y, bp</th>
            <th scope="col">Read</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <Row key={r.key} r={r} />
          ))}
        </tbody>
      </table>
      {snapshot.steepener.warning ? (
        <p className="curve-trade curve-steep-trade">
          <strong>Trade it: a steepener.</strong> Buy the 2Y and sell the 30Y, sized so 1bp moves the same on both legs.
        </p>
      ) : null}
      <ShareSlot>{share}</ShareSlot>
    </section>
  )
}

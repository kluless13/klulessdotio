import type { ReactNode } from "react"
import type { CurveCopy } from "@/lib/curve/copy"
import { rate } from "@/lib/curve/copy/format"
import { expectRows, type ExpectRow } from "@/lib/curve/front/expect"
import type { CurveSnapshot } from "@/lib/curve/types"
import { InfoTip } from "../InfoTip"
import { ExpectChart } from "./ExpectChart"
import { CardHead, ShareSlot } from "./parts"

type Props = { snapshot: CurveSnapshot; copy: CurveCopy; share?: ReactNode }

function YearTwoTable({ rows }: { rows: readonly ExpectRow[] }) {
  return (
    <table className="curve-table curve-expect-table">
      <thead>
        <tr>
          <th scope="col">Priced for year 2</th>
          <th scope="col">vs Fed</th>
          <th scope="col">Moves</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.label} className={r.now ? "is-now" : undefined}>
            <td>{r.label}</td>
            <td className="curve-num">{r.vsFed}</td>
            <td>{r.moves}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

/** What the curve has priced for the Fed over the next three years: a shareable signal. */
export function Expectations({ snapshot, copy, share }: Props) {
  const e = snapshot.expectations
  if (!e || !snapshot.fed) return null
  return (
    <section id="expect" className="curve-card curve-front-card" aria-label="What the market expects">
      <CardHead eyebrow="Front end · expectations" title="What the market expects" sub="Short rates the curve has locked in, vs the Fed today." />
      <div className="curve-front-body">
        <div className="curve-front-chart">
          <ExpectChart path={e.path} yearAgo={e.yearAgo?.path ?? null} fed={snapshot.fed} asof={snapshot.asof} nextMeeting={snapshot.nextMeeting} />
        </div>
        <div className="curve-expect-side">
          <div className="curve-expect-lead">
            {copy.expectHeadline ? <p className="curve-expect-headline curve-num">{copy.expectHeadline}</p> : null}
            {copy.expectSub ? <p className="curve-expect-sub">{copy.expectSub}</p> : null}
            {copy.meetingChip ? (
              <p className="curve-chip-note">
                <span className="curve-chip-dot" aria-hidden="true" />
                {copy.meetingChip}
              </p>
            ) : null}
          </div>
          <YearTwoTable rows={expectRows(e, snapshot.asof)} />
          <InfoTip label="How to read this" title="How to read this card">
            <ul className="curve-infotip-list">
              <li>Each step is the rate the curve has locked in for one stretch of time: next month, 1 to 3 months, 3 to 6, 6 to 12, then years 2 and 3.</li>
              <li>The flat line is the Fed&apos;s midpoint today, {rate(snapshot.fed.mid)}. A step above it means hikes are priced for that stretch; below it, cuts.</li>
              <li>The headline counts quarter-point moves in the 6 to 12 month step. The dashed path is what was priced a year ago.</li>
              <li>Near months include bill supply. Heavy Treasury bill issuance can lift the shortest steps with no change in what the Fed is expected to do.</li>
            </ul>
          </InfoTip>
        </div>
      </div>
      <ShareSlot>{share}</ShareSlot>
    </section>
  )
}

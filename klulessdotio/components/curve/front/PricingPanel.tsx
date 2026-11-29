import { formatNum } from "@/lib/curve/num"
import { signedInt } from "@/lib/curve/front/expect"
import type { RangeChange } from "@/lib/curve/front/pricing"
import type { CurveSnapshot } from "@/lib/curve/types"
import { Num } from "../Num"

type Props = { snapshot: CurveSnapshot; fedPricing: string | null; change: RangeChange | null }

type Row = { label: string; rate: string; vsFed?: string }

function rows(s: CurveSnapshot, change: RangeChange | null): Row[] {
  const fed = s.fed
  const path = s.fedPath
  return [
    ...(fed ? [{ label: `Fed now, mid of ${fed.lower.toFixed(2)} to ${fed.upper.toFixed(2)}`, rate: formatNum(fed.mid, "pct") }] : []),
    ...(path
      ? [
          { label: "Year one, the 1Y block", rate: formatNum(path.oneY, "pct"), vsFed: formatNum(path.oneYVsFed, "bp") },
          { label: "Year two, the 1Y1Y block", rate: formatNum(path.oneYOneY, "pct"), vsFed: formatNum(path.oneYOneYVsFed, "bp") },
        ]
      : []),
    ...(change ? [{ label: "This range: 2Y vs the Fed", rate: `${signedInt(change.twoY)} / ${formatNum(change.fed, "bp")}` }] : []),
  ]
}

/** What the 2Y and the 1Y blocks price against the Fed, beside the chart. */
export function PricingPanel({ snapshot, fedPricing, change }: Props) {
  const gap = snapshot.signals.front?.value
  return (
    <div className="curve-panel curve-pricing">
      <div className="curve-pricing-head">
        <p className="curve-pricing-title">What the 2Y is pricing</p>
        {gap !== undefined ? (
          <p className="curve-pricing-value">
            <Num value={gap} format="bp" />
            <span>{gap >= 0 ? "above the Fed" : "below the Fed"}</span>
          </p>
        ) : null}
        {fedPricing ? <p className="curve-pricing-read">{fedPricing}</p> : null}
      </div>
      <dl className="curve-pricing-rows">
        {rows(snapshot, change).map((r) => (
          <div key={r.label}>
            <dt>{r.label}</dt>
            <dd>
              <span className="curve-num">{r.rate}</span>
              {r.vsFed ? <span className="curve-num curve-pricing-vs">{r.vsFed}</span> : null}
            </dd>
          </div>
        ))}
      </dl>
      <p className="curve-front-foot">Treasury forwards carry a little term premium, so this reads slightly high. It&apos;s a guide, not a futures price.</p>
    </div>
  )
}

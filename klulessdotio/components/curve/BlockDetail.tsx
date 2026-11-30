import type { ReactNode } from "react"
import { describeBlock, spanText } from "@/lib/curve/blockView"
import { ordinal } from "@/lib/curve/copy/format"
import { roundAway } from "@/lib/curve/num"
import type { Block } from "@/lib/curve/math"
import { tenorLabel } from "@/lib/curve/tenor"
import { Num } from "./Num"

type Props = {
  block: Block
  /** The same block on the compare day, if the cuts give one. */
  then: Block | undefined
  spot: (t: number) => number
  /** "26 Aug" */
  compareLabel: string
  percentile: number | null
}

const tick = (x: number) => String(Number(x.toFixed(2)))

function Chain({ block, spot }: Pick<Props, "block" | "spot">) {
  return (
    <div className="curve-chain" role="group" aria-label="How it chains">
      <p className="curve-chain-title">How it chains</p>
      <div className="curve-chain-parts">
        <div className="curve-chain-part">
          <span className="curve-chain-name">{`${tenorLabel(block.from)} spot`}</span>
          <Num value={spot(block.from)} format="pct" />
        </div>
        <div className={`curve-chain-part curve-chain-part--${block.segment}`}>
          <span className="curve-chain-name">{block.name}</span>
          <Num value={block.rate} format="pct" />
        </div>
      </div>
      <div className="curve-chain-axis curve-num" aria-hidden="true">
        <span>year 0</span>
        <span>{tick(block.from)}</span>
        <span>{tick(block.to)}</span>
      </div>
      <div className="curve-chain-result">
        <span className="curve-chain-name">{`= ${tenorLabel(block.to)} spot`}</span>
        <Num value={spot(block.to)} format="pct" />
      </div>
    </div>
  )
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="curve-row">
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  )
}

/** The selected block: what it is, how it chains onto the spot curve, and how it compares. */
export function BlockDetail({ block, then, spot, compareLabel, percentile }: Props) {
  const vsSpot = (block.rate - spot(block.to)) * 100
  return (
    <section className="curve-panel curve-detail" aria-label="Selected block">
      <div className="curve-detail-head">
        <p className="curve-detail-span">
          <span className={`curve-swatch curve-swatch--${block.segment}`} aria-hidden="true" />
          {spanText(block)}
        </p>
        <div className="curve-detail-title">
          <h3>{block.name}</h3>
          <span className="curve-detail-rate">
            <Num value={block.rate} format="pct" />
          </span>
        </div>
        <p className="curve-detail-text">{describeBlock(block)}</p>
      </div>
      {block.from > 0 && <Chain block={block} spot={spot} />}
      <dl className="curve-rows">
        {then && (
          <Row label={`Since ${compareLabel}`}>
            <Num value={(block.rate - then.rate) * 100} format="bp" />
          </Row>
        )}
        {block.from > 0 && (
          <Row label={`${roundAway(vsSpot) >= 0 ? "Above" : "Below"} the ${tenorLabel(block.to)} spot`}>
            <Num value={vsSpot} format="bp" />
          </Row>
        )}
        {percentile !== null && (
          <Row label="1-year percentile">
            <span className="curve-num">{ordinal(Math.round(percentile))}</span>
          </Row>
        )}
      </dl>
    </section>
  )
}

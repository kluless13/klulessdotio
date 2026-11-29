import type { Block } from "@/lib/curve/math"
import { Num } from "./Num"

const TAIL_FROM = 20

/** Every tenor: one row per block, the hovered or chosen one picked out. */
export function BlockList({ blocks, emphasis }: { blocks: readonly Block[]; emphasis: string | null }) {
  return (
    <table className="curve-list" aria-label="Every block">
      <thead>
        <tr>
          <th scope="col">Block</th>
          <th scope="col">Rate</th>
        </tr>
      </thead>
      <tbody>
        {blocks.map((b) => (
          <tr key={b.name} className={b.name === emphasis ? "is-strong" : undefined}>
            <td className="curve-num">{b.name}</td>
            <td>
              <Num value={b.rate} format="pct" />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

/** Yearly: the highest and lowest one-year blocks and the average of the last ten. */
export function YearlySummary({ blocks }: { blocks: readonly Block[] }) {
  if (blocks.length === 0) return null
  const high = blocks.reduce((a, b) => (b.rate > a.rate ? b : a))
  const low = blocks.reduce((a, b) => (b.rate < a.rate ? b : a))
  const tail = blocks.filter((b) => b.from >= TAIL_FROM)
  const average = tail.reduce((s, b) => s + b.rate, 0) / Math.max(tail.length, 1)
  return (
    <section className="curve-panel curve-yearly" aria-label="Yearly blocks">
      <p className="curve-yearly-lead">{`${blocks.length} blocks, one per year. Each is the 1-year rate locked in for that year.`}</p>
      <dl className="curve-rows">
        <div className="curve-row">
          <dt>{`Highest · ${high.name}`}</dt>
          <dd>
            <Num value={high.rate} format="pct" />
          </dd>
        </div>
        <div className="curve-row">
          <dt>{`Lowest · ${low.name}`}</dt>
          <dd>
            <Num value={low.rate} format="pct" />
          </dd>
        </div>
        {tail.length > 0 && (
          <div className="curve-row">
            <dt>Years 20 to 30, average</dt>
            <dd>
              <Num value={average} format="pct" />
            </dd>
          </div>
        )}
      </dl>
      <p className="curve-yearly-note">Drawn on a smoothed curve, so the bars don&apos;t saw-tooth between quoted tenors.</p>
    </section>
  )
}

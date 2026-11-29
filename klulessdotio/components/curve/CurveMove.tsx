import type { ReactNode } from "react"
import type { CurveCopy } from "@/lib/curve/copy"
import { MOVE_TILES, SPREAD_ROWS, signed } from "@/lib/curve/moveView"
import type { CurveSnapshot } from "@/lib/curve/types"
import { CardHead, ShareSlot } from "./front/parts"
import { MoveBars } from "./MoveBars"

type Props = { snapshot: CurveSnapshot; copy: CurveCopy; share?: ReactNode }

const finite = (n: number) => Number.isFinite(n)

function Spreads({ spreads }: { spreads: CurveSnapshot["move"]["spreads"] }) {
  const rows = SPREAD_ROWS.filter((name) => finite(spreads[name].now) && finite(spreads[name].change))
  if (rows.length === 0) return null
  return (
    <table className="curve-table curve-move-spreads">
      <thead>
        <tr>
          <th scope="col">Spread</th>
          <th scope="col">Now, bp</th>
          <th scope="col">Change, bp</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((name) => (
          <tr key={name}>
            <td className="curve-num">{name}</td>
            <td className="curve-num">{signed(spreads[name].now)}</td>
            <td className="curve-num">{signed(spreads[name].change)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function Tiles({ current }: { current: string }) {
  return (
    <ul className="curve-move-tiles" aria-label="Move types">
      {MOVE_TILES.map((tile) => (
        <li key={tile.name} className="curve-move-tile" aria-current={tile.name === current ? "true" : undefined}>
          <strong>{tile.name}</strong>
          <span>{tile.text}</span>
        </li>
      ))}
    </ul>
  )
}

/** Per-tenor change bars, the four spreads and the six move types with the current one lit. A shareable signal. */
export function CurveMove({ snapshot, copy, share }: Props) {
  const { move } = snapshot
  return (
    <section id="move" className="curve-card curve-front-card" aria-label="Curve move">
      <CardHead tone="front" eyebrow="Curve · signal" title={copy.moveTitle ?? "Curve move"} sub={copy.moveRead} />
      <div className="curve-move-body">
        <div className="curve-move-chart-wrap">
          <MoveBars changes={move.changes} />
        </div>
        <Spreads spreads={move.spreads} />
      </div>
      <Tiles current={move.class} />
      <ShareSlot>{share}</ShareSlot>
    </section>
  )
}

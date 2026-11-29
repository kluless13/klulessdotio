import type { ChartNote } from "../front/annotations"
import { moveLabel } from "../front/annotations"
import { formatNum } from "../num"
import type { FedMove } from "../types"

export type TpNote = { note: ChartNote; full: string }

/** Each Fed move in the chart as a short on-chart label ("Fed −50bp") and its dated label for the accessible list. */
export function tpNotes(moves: readonly FedMove[], asof: string): TpNote[] {
  return moves.map((m) => ({
    note: { day: m.day, kind: "move", text: `Fed ${formatNum(m.bp, "bp")}` },
    full: moveLabel(m, asof),
  }))
}

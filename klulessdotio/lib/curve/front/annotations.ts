import { fmtDay } from "../copy/format"
import { formatNum } from "../num"
import type { FedMove, Point } from "../types"
import { lowPoint } from "./window"

export type ChartNote = { day: string; kind: "low" | "move"; text: string }

/** "27 Feb · 2Y low 3.38%", with the year when it differs from the as-of year. */
export function lowLabel([day, value]: Point, asof: string): string {
  return `${fmtDay(day, asof)} · 2Y low ${value.toFixed(2)}%`
}

/** "16 Sep · Fed +25bp". */
export function moveLabel(move: FedMove, asof: string): string {
  return `${fmtDay(move.day, asof)} · Fed ${formatNum(move.bp, "bp")}`
}

/** The 2Y chart's notes: the window's low first, then each Fed move in the window. */
export function chartNotes(window2y: readonly Point[], moves: readonly FedMove[], asof: string): ChartNote[] {
  const low = lowPoint(window2y)
  const lowNote: ChartNote[] = low ? [{ day: low[0], kind: "low", text: lowLabel(low, asof) }] : []
  return [...lowNote, ...moves.map((m): ChartNote => ({ day: m.day, kind: "move", text: moveLabel(m, asof) }))]
}

export type Placed = { row: number; anchor: "start" | "end" }
type Label = { x: number; text: string }

const CHAR_W = 6.4
const PAD = 6
const GAP = 10

type Span = readonly [number, number]

const overlaps = (row: readonly Span[], [from, to]: Span) => row.some(([a, b]) => from < b + GAP && to > a - GAP)

function span(l: Label, right: number): { anchor: Placed["anchor"]; at: Span } {
  const width = l.text.length * CHAR_W
  return l.x + PAD + width <= right ? { anchor: "start", at: [l.x + PAD, l.x + PAD + width] } : { anchor: "end", at: [l.x - PAD - width, l.x - PAD] }
}

/**
 * Stacks note labels in up to `rows` rows so none overlap, placing them in the order given, so earlier labels win
 * (the chart passes the window's low first). A label sits right of its line, or left of it near the right edge.
 * Labels stay between `left` and `right`, the plot's edges, so they never run into the axis labels beside it.
 * A label with no free row, or no room on either side of its line, gets null: its line is still drawn, and the full
 * list stays in the accessible notes.
 */
export function placeLabels(labels: readonly Label[], right: number, rows = 3, left = 0): (Placed | null)[] {
  const start = { taken: Array.from({ length: rows }, (): Span[] => []), out: [] as (Placed | null)[] }
  return labels.reduce((acc, l) => {
    const { anchor, at } = span(l, right)
    const row = at[0] < left ? -1 : acc.taken.findIndex((r) => !overlaps(r, at))
    if (row < 0) return { taken: acc.taken, out: [...acc.out, null] }
    return { taken: acc.taken.map((r, i) => (i === row ? [...r, at] : r)), out: [...acc.out, { row, anchor }] }
  }, start).out
}

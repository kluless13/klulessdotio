import { blocks, blockName, forward, pchipSpot, percentileRank, spotLinear, type Block } from "./math"
import { DEFAULT_BLOCK } from "./query"
import { sameYears, tenorLabel } from "./tenor"
import type { Curve } from "./types"

const LAST = 30
const DEFAULT_YEAR = 5
const whole = (x: number) => Number.isInteger(Math.round(x * 1e6) / 1e6)
const years = (x: number) => String(Number(x.toFixed(2)))
const months = (x: number) => String(Math.round(x * 12))

/** Spot in percent at any maturity: PCHIP for the smoothed yearly view, linear otherwise. */
export function spotAt(curve: Curve, smooth: boolean): (t: number) => number {
  const pchip = smooth ? pchipSpot(curve) : null
  return (t) => (pchip ? pchip(t) : spotLinear(curve, t)) * 100
}

/** "Years 5 to 10", or "Months 6 to 12" for a block inside the first year. */
export function spanText(block: Pick<Block, "from" | "to">): string {
  if (whole(block.from) && whole(block.to)) return `Years ${block.from} to ${block.to}`
  if (block.to <= 1) return `Months ${months(block.from)} to ${months(block.to)}`
  return `Years ${years(block.from)} to ${years(block.to)}`
}

/** "The 5-year rate the market locks in today, for a loan that starts in year 5." */
export function describeBlock(block: Pick<Block, "from" | "to">): string {
  const length = block.to - block.from
  const span = length < 1 ? `${months(length)}-month` : `${years(length)}-year`
  const start = block.from === 0 ? "today" : block.from < 1 ? `in month ${months(block.from)}` : `in year ${years(block.from)}`
  return `The ${span} rate the market locks in today, for a loan that starts ${start}.`
}

/** The tooltip line: the span and the two spot rates the block is built from. */
export function tooltipText(block: Pick<Block, "from" | "to">, spot: (t: number) => number): string {
  const end = `the ${tenorLabel(block.to)} at ${spot(block.to).toFixed(2)}%`
  if (block.from === 0) return `${spanText(block)}. The ${tenorLabel(block.to)} spot rate, ${spot(block.to).toFixed(2)}%.`
  return `${spanText(block)}. Built from the ${tenorLabel(block.from)} at ${spot(block.from).toFixed(2)}% and ${end}.`
}

/** The block a new cut falls inside and the two blocks it becomes, or null when the cut is already an edge. */
export function splitPreview(curve: Curve, cuts: readonly number[], cut: number): { split: Block; parts: [Block, Block] } | null {
  const current = blocks(curve, [...cuts])
  const split = current.find((b) => b.from < cut && cut < b.to && !sameYears(b.from, cut) && !sameYears(b.to, cut))
  if (!split) return null
  const after = blocks(curve, [...cuts, cut].sort((a, b) => a - b))
  const at = after.findIndex((b) => sameYears(b.from, split.from))
  return { split, parts: [after[at], after[at + 1]] }
}

/** Where today's block rate sits among the same block over the last year of curves, 0 to 100. */
export function yearPercentile(curves: readonly { curve: Curve }[], cuts: readonly number[], smooth: boolean, block: Block): number | null {
  if (curves.length === 0) return null
  const index = blocks(curves[0].curve, [...cuts], smooth).findIndex((b) => sameYears(b.from, block.from))
  if (index < 0) return null
  const rates = curves.map(({ curve }) => blocks(curve, [...cuts], smooth)[index].rate).filter(Number.isFinite)
  return rates.length === 0 ? null : percentileRank(rates, block.rate)
}

/** Any forward on the linear curve, starting `start` years out and lasting `length` years. */
export function anyForward(curve: Curve, start: number, length: number): { name: string; rate: number } {
  const end = Math.min(start + length, LAST)
  const rate = forward(spotLinear(curve, start) * 100, start, spotLinear(curve, end) * 100, end)
  return { name: blockName(start, end), rate }
}

/** The selected block, else 5Y5Y, else whichever block spans year 5, else the first. */
export function resolveBlock(list: readonly Block[], selected: string | null | undefined): Block | undefined {
  return (
    list.find((b) => b.name === selected) ??
    list.find((b) => b.name === DEFAULT_BLOCK) ??
    list.find((b) => b.from <= DEFAULT_YEAR && DEFAULT_YEAR < b.to) ??
    list[0]
  )
}

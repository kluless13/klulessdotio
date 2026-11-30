import { daysBetween, monthYear } from "./dates"
import type { Episode, FedMove, Series } from "./types"

const SNAP_DAYS = 3

// FRED dates a move from the day it takes effect; snap it back to the decision day (0 to 3 days before).
export function fedMoves(upper: Series, meetings: string[], since: string): FedMove[] {
  const moves: FedMove[] = []
  let prev: number | null = null
  for (const [day, value] of upper) {
    if (day < since) continue
    if (prev !== null && value !== prev) {
      const near = meetings.filter((m) => {
        const gap = daysBetween(m, day)
        return gap >= 0 && gap <= SNAP_DAYS
      })
      moves.push({ day: near.at(-1) ?? day, bp: Math.round((value - prev) * 100) })
    }
    prev = value
  }
  return moves
}

// First move of each cycle (a change of direction), newest first.
export function episodes(moves: FedMove[]): Episode[] {
  const out: Episode[] = []
  let lastSign = 0
  for (const move of moves) {
    const sign = move.bp > 0 ? 1 : -1
    if (sign !== lastSign) out.push({ day: move.day, label: `First ${sign > 0 ? "hike" : "cut"}, ${monthYear(move.day)}` })
    lastSign = sign
  }
  return out.reverse()
}

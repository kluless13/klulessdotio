import { roundAway } from "../num"
import type { Belly } from "../types"

/** Whole-percent shares of the 5Y's pull. The long end takes the rest so the two always add to 100. Null when missing. */
export function pullShares(pull: Belly["pull"]): { front: number; long: number } | null {
  if (!pull || !Number.isFinite(pull.front) || !Number.isFinite(pull.long)) return null
  const front = Math.min(100, Math.max(0, roundAway(pull.front)))
  return { front, long: 100 - front }
}

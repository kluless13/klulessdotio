/** Pure timing for "removed, ten seconds to undo". The store and the line on screen both read from these. */

export const UNDO_MS = 10_000

export type Pending = {
  key: string
  /** Where the item sat in the bag, so undo puts it back in the same spot */
  index: number
  title: string
  /** Milliseconds left when the timer last stopped or started */
  remaining: number
  /** When the timer last started running, or null while paused */
  resumedAt: number | null
}

export type Row = { kind: "item"; key: string } | { kind: "removed"; pending: Pending }

export function startPending(item: { key: string; index: number; title: string }, now: number): Pending {
  return { ...item, remaining: UNDO_MS, resumedAt: now }
}

export function remainingAt(p: Pending, now: number): number {
  if (p.resumedAt === null) return p.remaining
  return Math.max(0, p.remaining - (now - p.resumedAt))
}

export function secondsLeft(p: Pending, now: number): number {
  return Math.floor(remainingAt(p, now) / 1000)
}

export function pausePending(p: Pending, now: number): Pending {
  if (p.resumedAt === null) return p
  return { ...p, remaining: remainingAt(p, now), resumedAt: null }
}

export function resumePending(p: Pending, now: number): Pending {
  if (p.resumedAt !== null) return p
  return { ...p, resumedAt: now }
}

/** The bag's items with each removed line put back where its item was, oldest removal first */
export function mergeRows(keys: readonly string[], pendings: readonly Pending[]): Row[] {
  const items: Row[] = keys.map((key) => ({ kind: "item", key }))
  return pendings.reduce<Row[]>((rows, pending) => {
    const at = Math.min(Math.max(pending.index, 0), rows.length)
    return [...rows.slice(0, at), { kind: "removed", pending }, ...rows.slice(at)]
  }, items)
}

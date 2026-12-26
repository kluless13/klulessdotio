"use client"

import { useSyncExternalStore } from "react"
import { findProduct } from "../data/catalog"
import { markQuiet } from "./arrival"
import { removeItem, restoreItem } from "./store"
import { pausePending, remainingAt, resumePending, startPending, type Pending } from "./undo-logic"

/**
 * Items removed in the last ten seconds, so they can be put back. Lives outside any component,
 * so closing the bag dropdown doesn't cancel the countdown.
 */

type Listener = () => void

const EMPTY: readonly Pending[] = Object.freeze([])
let pendings: readonly Pending[] = EMPTY
const timers = new Map<string, ReturnType<typeof setTimeout>>()
const listeners = new Set<Listener>()

function commit(next: readonly Pending[]): void {
  pendings = Object.freeze([...next])
  listeners.forEach((listener) => listener())
}

function clearTimer(key: string): void {
  const timer = timers.get(key)
  if (timer) clearTimeout(timer)
  timers.delete(key)
}

function schedule(p: Pending): void {
  clearTimer(p.key)
  if (p.resumedAt === null) return
  timers.set(
    p.key,
    setTimeout(() => expire(p.key), remainingAt(p, Date.now())),
  )
}

function expire(key: string): void {
  clearTimer(key)
  commit(pendings.filter((p) => p.key !== key))
}

/** Takes the item out of the bag at once (the total updates straight away) and starts its ten seconds */
export function removeWithUndo(key: string): void {
  const product = findProduct(key)
  const index = removeItem(key)
  if (!product || index === -1) return
  const pending = startPending({ key, index, title: product.title }, Date.now())
  commit([...pendings.filter((p) => p.key !== key), pending])
  schedule(pending)
}

export function undoRemove(key: string): void {
  const pending = pendings.find((p) => p.key === key)
  if (!pending) return
  clearTimer(key)
  markQuiet(key)
  restoreItem(key, pending.index)
  commit(pendings.filter((p) => p.key !== key))
}

function update(key: string, change: (p: Pending, now: number) => Pending): void {
  const now = Date.now()
  const next = pendings.map((p) => (p.key === key ? change(p, now) : p))
  commit(next)
  const changed = next.find((p) => p.key === key)
  if (changed) schedule(changed)
}

export const pauseUndo = (key: string) => update(key, pausePending)
export const resumeUndo = (key: string) => update(key, resumePending)

/** Clears every pending removal, used once an order is paid */
export function clearUndo(): void {
  timers.forEach((timer) => clearTimeout(timer))
  timers.clear()
  commit(EMPTY)
}

function subscribe(listener: Listener): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function usePendingRemovals(): readonly Pending[] {
  return useSyncExternalStore(
    subscribe,
    () => pendings,
    () => EMPTY,
  )
}

"use client"

import { useSyncExternalStore } from "react"

/**
 * Items whose orb is still on its way to the header bag. The bag is already updated, but the header
 * holds back the count, the bump and the "added" note until the orb lands.
 */

type Listener = () => void
type LandListener = (key: string) => void
type Flight = { cancel: () => void; safety: ReturnType<typeof setTimeout> }

const EMPTY: ReadonlySet<string> = Object.freeze(new Set<string>())
let flying: ReadonlySet<string> = EMPTY
let flights: ReadonlyMap<string, Flight> = new Map()
const listeners = new Set<Listener>()
const landListeners = new Set<LandListener>()

/** Extra time after the planned landing before a stuck flight (a hidden tab, say) lets go anyway */
const SAFETY_MS = 1000

function commit(next: ReadonlySet<string>): void {
  flying = Object.freeze(new Set(next))
  listeners.forEach((listener) => listener())
}

function without<T>(map: ReadonlyMap<string, T>, key: string): Map<string, T> {
  return new Map([...map].filter(([k]) => k !== key))
}

/** Starts tracking a flight. `cancel` stops its animation and tidies its nodes away. */
export function beginFlight(key: string, durationMs: number, cancel: () => void): void {
  cancelFlight(key)
  const safety = setTimeout(() => settle(key), durationMs + SAFETY_MS)
  flights = new Map([...flights, [key, { cancel, safety }]])
  commit(new Set([...flying, key]))
}

/** The orb landed (or was called off). Landing tells the header to bump and show the note. */
export function endFlight(key: string, landed: boolean): void {
  const flight = flights.get(key)
  if (!flight) return
  clearTimeout(flight.safety)
  flights = without(flights, key)
  commit(new Set([...flying].filter((k) => k !== key)))
  if (landed) landListeners.forEach((listener) => listener(key))
}

/** A flight that never finished (its animation frozen in a background tab): land it and tidy its nodes */
function settle(key: string): void {
  const flight = flights.get(key)
  if (!flight) return
  endFlight(key, true)
  flight.cancel()
}

/** Calls off a flight mid-air: used when the same item is tapped again to take it out */
export function cancelFlight(key: string): void {
  const flight = flights.get(key)
  if (!flight) return
  endFlight(key, false)
  flight.cancel()
}

export function isFlying(key: string): boolean {
  return flying.has(key)
}

export function getFlying(): ReadonlySet<string> {
  return flying
}

export function onLand(listener: LandListener): () => void {
  landListeners.add(listener)
  return () => landListeners.delete(listener)
}

function subscribe(listener: Listener): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useFlying(): ReadonlySet<string> {
  return useSyncExternalStore(subscribe, getFlying, () => EMPTY)
}

"use client"

import { useEffect, useRef, useState } from "react"
import { findProduct, type Product } from "../data/catalog"
import { BUMP_KEYFRAMES, COUNT_DOWN_KEYFRAMES, COUNT_UP_KEYFRAMES, TIMING } from "./flight-path"
import { play, visibleBag } from "./fly"
import { isFlying, onLand, useFlying } from "./in-flight"
import { getCart, useCart } from "./store"

/**
 * Lets the header bag play its "arriving" moment whenever something new lands in the bag,
 * from any button on any page. Paper: "Adding to cart · states", Bag frames.
 * Items sent with a flying orb arrive when the orb lands, not when they enter the bag.
 */

/** How long the bag keeps its brighter glow after a landing */
const ARRIVE_MS = 420
const NOTE_MS = 4000

/** Keys put back by Undo: they return quietly, without the arrival or the note */
let quiet: ReadonlySet<string> = new Set()

export function markQuiet(key: string): void {
  quiet = new Set([...quiet, key])
}

function takeNew(prev: readonly string[], next: readonly string[]): string[] {
  const fresh = next.filter((key) => !prev.includes(key))
  const loud = fresh.filter((key) => !quiet.has(key))
  quiet = new Set([...quiet].filter((key) => !fresh.includes(key)))
  return loud
}

export type BagArrival = {
  /** True for a moment after something lands, while the bag glows a little brighter */
  arriving: boolean
  /** The thing just added, for the small "added · View cart" note */
  added: Product | null
  /** The count to draw on the bag: items still flying in aren't counted until they land */
  shownCount: number
  dismiss: () => void
}

function bump(): void {
  const bag = visibleBag()
  play(bag, BUMP_KEYFRAMES, TIMING.bumpMs, "ease-out")
  play(bag?.querySelector(".amy-bag-count") ?? null, COUNT_UP_KEYFRAMES, TIMING.bumpMs)
}

function easeCountDown(): void {
  play(visibleBag()?.querySelector(".amy-bag-count") ?? null, COUNT_DOWN_KEYFRAMES, 260)
}

export function useBagArrival(): BagArrival {
  const cart = useCart()
  const flying = useFlying()
  const prev = useRef<readonly string[] | null>(null)
  const [pulse, setPulse] = useState(0)
  const [arriving, setArriving] = useState(false)
  const [added, setAdded] = useState<Product | null>(null)
  const shownCount = cart.filter((key) => !flying.has(key)).length
  const prevShown = useRef(shownCount)

  const arrive = (product: Product) => {
    setAdded(product)
    setPulse((n) => n + 1)
  }

  useEffect(() => {
    // While hydrating, the render still holds the server's empty bag. Comparing against it would
    // make everything saved from an earlier visit look newly added, so wait for the real bag.
    if (cart !== getCart()) return
    // The first run only learns what was already in the bag when the page opened
    if (prev.current === null) {
      prev.current = getCart()
      return
    }
    // Items with an orb on the way arrive when it lands (see onLand below)
    const fresh = takeNew(prev.current, cart).filter((key) => !isFlying(key))
    prev.current = cart
    const product = fresh.length > 0 ? findProduct(fresh[fresh.length - 1]) : undefined
    if (product) arrive(product)
  }, [cart])

  useEffect(
    () =>
      onLand((key) => {
        const product = findProduct(key)
        if (product && getCart().includes(key)) arrive(product)
      }),
    [],
  )

  // Runs after the render that shows the new count, so the count badge exists to animate
  useEffect(() => {
    if (pulse === 0) return
    setArriving(true)
    bump()
    const timer = setTimeout(() => setArriving(false), ARRIVE_MS)
    return () => clearTimeout(timer)
  }, [pulse])

  useEffect(() => {
    if (shownCount < prevShown.current && shownCount > 0) easeCountDown()
    prevShown.current = shownCount
  }, [shownCount])

  useEffect(() => {
    if (!added) return
    const timer = setTimeout(() => setAdded(null), NOTE_MS)
    return () => clearTimeout(timer)
  }, [added])

  return { arriving, added, shownCount, dismiss: () => setAdded(null) }
}

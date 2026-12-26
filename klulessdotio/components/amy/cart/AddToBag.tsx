"use client"

import { useEffect, useRef, useState, type CSSProperties } from "react"
import { findProduct } from "../data/catalog"
import { BagCheckIcon, BagPlusIcon } from "../icons"
import { RELEASE_ADD_KEYFRAMES, RELEASE_REMOVE_KEYFRAMES, TIMING, toggleIntent } from "./flight-path"
import { findLanding, flyToBag, play } from "./fly"
import { cancelFlight } from "./in-flight"
import { addItem, useCart } from "./store"
import { removeWithUndo, undoRemove } from "./undo"
import "@/app/amy/styles/cart-add.css"

const SIZES = { sm: 44, md: 48, lg: 54 } as const

function BagMinusIcon({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className="amy-add-icon amy-add-icon-minus">
      <g fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
        <path d="M12.5 21h-3.926a3 3 0 0 1 -2.965 -2.544l-1.255 -8.152a2 2 0 0 1 1.977 -2.304h11.339a2 2 0 0 1 1.977 2.304l-.263 1.708" />
        <path d="M16 19h6M9 11v-5a3 3 0 0 1 6 0v5" />
      </g>
    </svg>
  )
}

/**
 * Transitions switch on only after the first paint, so a button whose item was already in the bag
 * when the page opened shows its in-bag look straight away, with nothing replaying.
 */
function useLive(): boolean {
  const [live, setLive] = useState(false)
  useEffect(() => {
    let second = 0
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(() => setLive(true))
    })
    return () => {
      cancelAnimationFrame(first)
      cancelAnimationFrame(second)
    }
  }, [])
  return live
}

/**
 * Square bag button that toggles. Out of the bag it shows a bag-plus; tapping it squishes, sends a
 * glowing orb arcing up into the header bag, and morphs to a lilac bag-check as the orb leaves.
 * In the bag, tapping it takes the item out again (with the header's "Removed · Undo"); on hover the
 * check softly turns into a minus to say so. Always placed BEFORE the Book or Buy button.
 */
export function AddToBag({
  productKey,
  size = "md",
  label,
  tone = "glass",
}: {
  productKey: string
  size?: keyof typeof SIZES
  label?: string
  /** "ink" is the outlined dark version for ivory cards */
  tone?: "glass" | "ink"
}) {
  const inBag = useCart().includes(productKey)
  const live = useLive()
  const ref = useRef<HTMLButtonElement>(null)
  // Just added: the morph waits for the orb to leave, and the remove hint waits for the pointer to leave
  const [launched, setLaunched] = useState(false)
  const [fresh, setFresh] = useState(false)
  const lastToggle = useRef(0)
  const product = findProduct(productKey)

  if (!product) return null

  const add = () => {
    const landing = findLanding()
    play(ref.current, RELEASE_ADD_KEYFRAMES, TIMING.releaseMs, "ease-out")
    setFresh(true)
    setLaunched(landing !== null)
    // Registered before the bag changes, so the header holds the count until the orb lands
    if (landing && ref.current) flyToBag(productKey, ref.current, landing)
    // A removal still waiting on Undo is simply undone, so the item goes back where it was
    undoRemove(productKey)
    addItem(productKey)
  }

  const remove = () => {
    cancelFlight(productKey)
    play(ref.current, RELEASE_REMOVE_KEYFRAMES, TIMING.removeReleaseMs, "ease-out")
    setFresh(false)
    setLaunched(false)
    removeWithUndo(productKey)
  }

  const onClick = () => {
    // A habitual double-click shouldn't add and then take straight back out
    const now = performance.now()
    if (now - lastToggle.current < TIMING.toggleGuardMs) return
    lastToggle.current = now
    if (toggleIntent(inBag) === "add") add()
    else remove()
  }

  const px = SIZES[size]
  const icon = Math.round(px * 0.45)
  const classes = [
    "amy-add",
    inBag ? "amy-add-in" : "amy-add-out",
    tone === "ink" ? "amy-add-ink" : "",
    live ? "amy-add-live" : "",
    launched ? "amy-add-launch" : "",
    fresh ? "amy-add-fresh" : "",
  ]
  const style = { width: px, height: px, "--launch-delay": `${TIMING.launchDelayMs}ms` } as CSSProperties
  const tip = inBag ? (fresh ? "In your bag" : "Remove from bag") : "Add to cart"

  return (
    <button
      ref={ref}
      type="button"
      data-keeps-bag=""
      className={classes.filter(Boolean).join(" ")}
      style={style}
      aria-label={inBag ? `Remove ${product.title} from bag` : (label ?? `Add ${product.title} to bag`)}
      onClick={onClick}
      onPointerLeave={() => setFresh(false)}
      onBlur={() => setFresh(false)}
    >
      <span className="amy-add-icons" aria-hidden="true">
        <BagPlusIcon size={icon} className="amy-add-icon amy-add-icon-plus" />
        <BagCheckIcon size={icon} className="amy-add-icon amy-add-icon-check" />
        <BagMinusIcon size={icon} />
      </span>
      <span className="amy-add-tip" aria-hidden="true">
        {tip}
      </span>
    </button>
  )
}

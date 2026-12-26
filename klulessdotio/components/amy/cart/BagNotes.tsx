"use client"

import type { BagArrival } from "./arrival"
import { undoRemove, usePendingRemovals } from "./undo"
import "@/app/amy/styles/cart.css"

/**
 * The small note that sits under the header bag while the dropdown is closed:
 * "Aries guide added · View cart" for a few seconds after adding, or "Removed · Undo"
 * while a removal can still be undone. Paper: Bag frames on "Adding to cart · states", undo rules on a63M.
 */
export function BagNotes({ open, arrival, onViewCart }: { open: boolean; arrival: BagArrival; onViewCart: () => void }) {
  const pendings = usePendingRemovals()
  const latest = pendings[pendings.length - 1]

  if (open) return null

  if (latest) {
    return (
      <div className="amy-bag-note">
        <span>Removed</span>
        <button
          type="button"
          className="amy-bag-note-action"
          aria-label={`Undo removing ${latest.title}`}
          onClick={() => undoRemove(latest.key)}
        >
          Undo
        </button>
      </div>
    )
  }

  if (!arrival.added) return null

  return (
    <div className="amy-bag-note" role="status">
      <span>{arrival.added.title} added</span>
      <button
        type="button"
        className="amy-bag-note-action"
        onClick={() => {
          arrival.dismiss()
          onViewCart()
        }}
      >
        View cart
      </button>
    </div>
  )
}

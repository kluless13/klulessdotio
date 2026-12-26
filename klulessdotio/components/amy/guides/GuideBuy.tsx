"use client"

import { useRouter } from "next/navigation"
import { AddToBag } from "../cart/AddToBag"
import { addItem } from "../cart/store"
import { BASE } from "../data/site"
import { formatPrice } from "../data/catalog"
import type { Sign } from "../data/signs"
import { ArrowIcon } from "../icons"

/** The hero's buttons: the bag button first, then "Buy now", which puts the guide in the bag and goes to checkout. */
export function GuideBuy({ sign }: { sign: Sign }) {
  const router = useRouter()
  const productKey = `guide:${sign.id}`

  const buyNow = () => {
    addItem(productKey)
    router.push(`${BASE}/checkout`)
  }

  return (
    <div className="guide-hero-buttons">
      <AddToBag productKey={productKey} size="lg" />
      <button type="button" className="amy-btn guide-buy" onClick={buyNow}>
        Buy now · {formatPrice(sign.price)}
        <ArrowIcon />
      </button>
    </div>
  )
}

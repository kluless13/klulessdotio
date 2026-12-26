"use client"

import Link from "next/link"
import { useEffect, useRef } from "react"
import { findProduct, formatPrice } from "../data/catalog"
import { BASE } from "../data/site"
import { ArrowIcon, BagPlusIcon } from "../icons"
import { BagRows } from "./BagRows"
import { ProductThumb } from "./ProductThumb"
import { bagLine } from "./lines"
import { useFlying } from "./in-flight"
import { addItem, cartTotal, useCart } from "./store"
import { usePendingRemovals } from "./undo"
import "@/app/amy/styles/cart.css"

const PAIR_KEY = "reading:2027"

/** "Add your 2027 report": a slim pairs-well row, hidden once the report is in the bag */
function PairRow({ onAdded, withBirthChart }: { onAdded: () => void; withBirthChart: boolean }) {
  const product = findProduct(PAIR_KEY)
  if (!product) return null
  const line = withBirthChart ? "Pairs with your birth chart" : "The year ahead, month by month"
  return (
    <div className="amy-pair">
      <ProductThumb productKey={PAIR_KEY} size={44} radius={0} artOnly />
      <div className="amy-pair-text">
        <p className="amy-pair-title">Add your 2027 report</p>
        <p className="amy-pair-line">
          {line} · {formatPrice(product.price)}
        </p>
      </div>
      <button
        type="button"
        className="amy-pair-add"
        aria-label={`Add ${product.title} to bag`}
        onClick={() => {
          addItem(PAIR_KEY)
          onAdded()
        }}
      >
        <BagPlusIcon size={18} />
      </button>
    </div>
  )
}

function EmptyBag({ onClose }: { onClose: () => void }) {
  return (
    <div className="amy-cart-empty">
      <p className="amy-cart-empty-title">Your bag is empty</p>
      <Link href={`${BASE}/readings`} className="amy-cart-link" onClick={onClose}>
        See readings
      </Link>
    </div>
  )
}

/**
 * The bag dropdown hanging from the header bag (Paper "Cart dropdown"). No dimming, no heading.
 * On phones it becomes a bottom sheet over a full-screen dim (Paper "Phone · Bag open").
 * The header handles outside clicks and Escape; this moves focus to the first control on open.
 */
export function CartDropdown({ id, onClose, closing = false }: { id: string; onClose: () => void; closing?: boolean }) {
  const flying = useFlying()
  // Items with an orb still on its way join the list when it lands on the bag, not when clicked
  const cart = useCart().filter((key) => !flying.has(key))
  const pendings = usePendingRemovals()
  const panelRef = useRef<HTMLDivElement>(null)
  const checkoutRef = useRef<HTMLAnchorElement>(null)

  useEffect(() => {
    const first = panelRef.current?.querySelector<HTMLElement>("a[href], button:not([disabled])")
    first?.focus()
  }, [])

  const hasItems = cart.length > 0
  const showPair = hasItems && !cart.includes(PAIR_KEY) && !pendings.some((p) => p.key === PAIR_KEY)

  return (
    <>
      {/* Phones only: dims the whole screen, header included, behind the bottom sheet */}
      <div className={`amy-bag-scrim${closing ? " is-closing" : ""}`} aria-hidden="true" onClick={onClose} />
      <div id={id} ref={panelRef} className={`amy-bag-panel${closing ? " is-closing" : ""}`} role="dialog" aria-label="Your bag">
        <span className="amy-bag-handle" aria-hidden="true" />
        <svg className="amy-bag-caret" width="22" height="11" viewBox="0 0 22 11" aria-hidden="true">
          <path d="M0 11 L11 0.7 L22 11 Z" fill="#1C1724" />
          <path d="M0.5 10.6 L11 0.7 L21.5 10.6" fill="none" stroke="#FFF8EE2E" />
        </svg>

        <BagRows keys={cart} lineFor={bagLine} variant="drop" />

        {!hasItems && <EmptyBag onClose={onClose} />}

        {showPair && <PairRow withBirthChart={cart.includes("reading:birth-chart")} onAdded={() => checkoutRef.current?.focus()} />}

        {hasItems && (
          <>
            <div className="amy-cart-total">
              <p>Total</p>
              <p className="amy-cart-total-sum">{formatPrice(cartTotal(cart))}</p>
            </div>
            <div className="amy-cart-actions">
              <Link ref={checkoutRef} href={`${BASE}/checkout`} className="amy-btn amy-btn-ivory amy-btn-block" onClick={onClose}>
                Checkout
                <ArrowIcon />
              </Link>
              <button type="button" className="amy-cart-link" onClick={onClose}>
                Keep browsing
              </button>
            </div>
          </>
        )}
      </div>
    </>
  )
}

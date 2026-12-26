"use client"

import Link from "next/link"
import { BASE } from "../data/site"
import { BirthSection } from "./BirthSection"
import { ContactSection } from "./ContactSection"
import { OrderSummary } from "./OrderSummary"
import { PaidCurtain } from "./PaidCurtain"
import { PaymentSection } from "./PaymentSection"
import { useCheckout } from "./useCheckout"
import "@/app/amy/styles/checkout-pay.css"

function EmptyCheckout() {
  return (
    <div className="amy-co-empty">
      <p className="amy-co-empty-title">Your bag is empty</p>
      <p className="amy-co-note">Pick a reading written for your chart, or a sign guide to download.</p>
      <div className="amy-co-empty-links">
        <Link href={`${BASE}/readings`} className="amy-btn amy-btn-ivory amy-btn-md">
          See readings
        </Link>
        <Link href={`${BASE}/guides`} className="amy-cart-link">
          See guides
        </Link>
      </div>
    </div>
  )
}

/** One-page checkout (Paper "Page · Checkout · one page" and its payment-locked state). Demo only: nothing is charged. */
export function CheckoutView() {
  const co = useCheckout()
  const empty = co.cart.length === 0 && co.status !== "paid"

  return (
    <div className="amy-wrap amy-co-body">
      <div className="amy-co-form">
        <h1 className="amy-co-title">Checkout</h1>
        {!co.ready ? null : empty ? (
          <EmptyCheckout />
        ) : (
          <>
            <ContactSection co={co} />
            {co.needs.birth && <BirthSection co={co} />}
            <PaymentSection co={co} />
          </>
        )}
      </div>
      {co.ready && !empty && <OrderSummary co={co} />}
      {co.curtain && <PaidCurtain origin={co.curtain} />}
    </div>
  )
}

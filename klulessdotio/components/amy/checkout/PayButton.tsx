"use client"

import { cartTotal } from "../cart/store"
import { formatPrice } from "../data/catalog"
import { CheckIcon, LockIcon } from "../icons"
import { payHint } from "./rules"
import type { Checkout } from "./useCheckout"

export const DECLINED_TEXT = "Your bank declined this card. Nothing was charged. Try another card or a wallet."

function Spinner() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" className="amy-spin" aria-hidden="true">
      <circle cx="12" cy="12" r="8" fill="none" stroke="#19161F33" strokeWidth="2" />
      <path d="M12 4a8 8 0 0 1 8 8" fill="none" stroke="#19161F" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

function AlertIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" className="amy-alert-icon">
      <circle cx="12" cy="12" r="9" fill="none" stroke="#E8B4AE" strokeWidth="1.7" />
      <path d="M12 7.5v5.5M12 16.5v.01" fill="none" stroke="#E8B4AE" strokeWidth="1.9" strokeLinecap="round" />
    </svg>
  )
}

/** A calm rose note: never a red page, and it says clearly that no money moved */
export function DeclinedNote() {
  return (
    <div className="amy-declined" role="alert">
      <AlertIcon />
      <p>{DECLINED_TEXT}</p>
    </div>
  )
}

/** The one missing thing, named above the Pay button (amber), or what's wrong (rose) */
export function PayHint({ co, align }: { co: Checkout; align: "center" | "start" }) {
  if (co.status === "declined") return null
  const gap = co.gaps[0]
  if (!gap) return null
  const rose = gap.kind === "invalid" && gap.section === "card"
  return (
    <p className={`amy-pay-hint amy-pay-hint-${align}${rose ? " is-rose" : ""}`}>
      <span className={`amy-dot ${rose ? "amy-dot-rose" : "amy-dot-amber"}`} aria-hidden="true" />
      {payHint(gap)}
    </p>
  )
}

/**
 * Pay: locked grey with a lock until nothing is missing (pressing it then goes to the first gap),
 * moonlit ivory when ready, "Paying" with a spinner, "Try again" after a decline, lilac "Paid" for a beat.
 */
export function PayButton({ co }: { co: Checkout }) {
  const total = formatPrice(cartTotal(co.cart))
  const locked = co.gaps.length > 0 && co.status !== "paying" && co.status !== "paid"

  const content = {
    paying: (
      <>
        <Spinner />
        Paying
      </>
    ),
    paid: (
      <>
        <CheckIcon size={17} />
        Paid
      </>
    ),
    declined: <>Try again · {total}</>,
    idle: (
      <>
        <LockIcon size={16} />
        Pay {total}
      </>
    ),
  }[co.status]

  const tone =
    co.status === "paid" ? "amy-pay-paid" : co.status === "paying" ? "amy-pay-paying" : locked ? "amy-pay-locked" : "amy-pay-ready"
  const busy = co.status === "paying" || co.status === "paid"

  return (
    <button
      type="button"
      className={`amy-pay ${tone}`}
      aria-disabled={locked || busy ? "true" : undefined}
      aria-busy={busy || undefined}
      onClick={() => co.pay("card")}
    >
      {content}
    </button>
  )
}

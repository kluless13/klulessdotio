"use client"

import { DELIVERY_DAYS } from "../data/site"
import { LockIcon } from "../icons"
import { CardBox } from "./CardBox"
import { PayButton, PayHint } from "./PayButton"
import { lockNote } from "./rules"
import type { Checkout } from "./useCheckout"
import { Wallets } from "./Wallets"

function MailIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="none"
      stroke="#C9B6F2"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 7a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v10a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-10z" />
      <path d="M3 7l9 6l9 -6" />
    </svg>
  )
}

function SmallLock() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="none"
      stroke="#A69FB3"
      strokeWidth="1.7"
      className="amy-co-secure-icon"
    >
      <rect x="5" y="10.5" width="14" height="10" rx="2.5" />
      <path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" />
    </svg>
  )
}

/** Payment: wallets, "or pay by card", the card box, Pay, the promise and the encryption note. Locked and dimmed until the details above are done. */
export function PaymentSection({ co }: { co: Checkout }) {
  const firstDetailGap = co.detailGaps[0]
  const locked = Boolean(firstDetailGap)
  const busy = co.status === "paying" || co.status === "paid"
  const promise = co.needs.birth
    ? `Amy sends your readings by email within ${DELIVERY_DAYS} days`
    : "Your guide downloads right after you pay"

  return (
    <section className="amy-co-section amy-co-pay" aria-labelledby="co-pay-title">
      <h2 id="co-pay-title" className="amy-h3">
        Payment
      </h2>

      {firstDetailGap && (
        <p className="amy-co-locknote">
          <LockIcon size={16} stroke="#F2C28B" />
          {lockNote(firstDetailGap)}
        </p>
      )}

      <fieldset className={`amy-co-payfields${locked ? " is-locked" : ""}`} disabled={locked || busy}>
        <legend className="amy-sr">Pay with a wallet or card</legend>
        <Wallets co={co} locked={locked} />
        <p className="amy-co-or">or pay by card</p>
        <div className={`amy-co-card amy-co-cardwrap${locked ? "" : " is-lilac"}`}>
          <CardBox co={co} />
        </div>
      </fieldset>

      <PayHint co={co} align="center" />
      <PayButton co={co} />

      <p className="amy-co-promise">
        <MailIcon />
        {promise}
      </p>
      <p className="amy-co-secure">
        <SmallLock />
        Card details are encrypted and handled by the payment provider. Amy never sees your card number.
      </p>
    </section>
  )
}

"use client"

import { CheckIcon } from "../icons"
import { demoCard, isDemoCard } from "./demoCard"
import { Field } from "./Field"
import { flagFor } from "./flags"
import { formatCardNumber, formatExpiry, digits } from "./rules"
import type { Checkout } from "./useCheckout"
import "@/app/amy/styles/checkout-demo.css"

function Brands() {
  return (
    <span className="amy-brands" aria-hidden="true">
      <span className="amy-brand amy-brand-visa">Visa</span>
      <svg width="34" height="22" viewBox="0 0 34 22">
        <rect x="0.5" y="0.5" width="33" height="21" rx="3.5" fill="#0E0B12" stroke="#EDE6DA33" />
        <circle cx="14" cy="11" r="6" fill="#EB001B" />
        <circle cx="20" cy="11" r="6" fill="#F79E1BE6" />
      </svg>
      <span className="amy-brand amy-brand-amex">Amex</span>
    </span>
  )
}

function CvcIcon() {
  return (
    <svg width="22" height="16" viewBox="0 0 22 16" aria-hidden="true">
      <rect x="1" y="1" width="20" height="14" rx="2.5" fill="none" stroke="#F0E6CF80" strokeWidth="1.4" />
      <path d="M1 5h20" stroke="#F0E6CF80" strokeWidth="1.4" />
      <rect x="12" y="8.5" width="6" height="3" rx="1" fill="#F0E6CF80" />
    </svg>
  )
}

function ErrorMark() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="9" fill="none" stroke="#E8B4AE" strokeWidth="1.7" />
      <path d="M12 7.5v5.5M12 16.5v.01" fill="none" stroke="#E8B4AE" strokeWidth="1.9" strokeLinecap="round" />
    </svg>
  )
}

function DemoCardIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3" y="6" width="15" height="11" rx="2" />
      <path d="M3 10h15" />
      <path d="M20.5 3.5v3M19 5h3" />
    </svg>
  )
}

/** For showing the whole checkout: one press fills a test card that pays. Demo only. */
function DemoCardRow({ co }: { co: Checkout }) {
  const filled = isDemoCard(co.form.card)
  return (
    <div className="amy-co-demo">
      <p className="amy-co-demo-note">Demo only. Nothing is charged. The card 4000 0000 0000 0002 shows a decline.</p>
      <button
        type="button"
        className={`amy-demo-chip${filled ? " is-filled" : ""}`}
        onClick={() => co.update({ card: demoCard(co.form.contact.name) })}
      >
        {filled ? <CheckIcon size={15} /> : <DemoCardIcon />}
        {filled ? "Demo card filled" : "Fill demo card"}
      </button>
    </div>
  )
}

/** The joined card box (number, then expiry and code), name on card and postcode. Demo: nothing leaves this page. */
export function CardBox({ co }: { co: Checkout }) {
  const { form, gaps, attempted, update, pulse } = co
  const opts = { sectionState: "needs" as const, attempted }
  const numberFlag = flagFor("card-number", gaps, opts)
  const expiryFlag = flagFor("card-expiry", gaps, opts)
  const cvcFlag = flagFor("card-cvc", gaps, opts)
  const boxFlags = [numberFlag, expiryFlag, cvcFlag]
  const tone = boxFlags.some((f) => f?.tone === "rose") ? "rose" : boxFlags.some((f) => f?.tone === "amber") ? "amber" : null
  const message = boxFlags.find((f) => f?.text)?.text
  const declined = co.status === "declined"

  return (
    <div className="amy-co-cardbox">
      <DemoCardRow co={co} />
      <div className="amy-field">
        <p id="co-card-label" className="amy-label">
          Card details
        </p>
        <div className={`amy-joined${tone ? ` is-${tone}` : ""}${declined ? " is-rose" : ""}`} role="group" aria-labelledby="co-card-label">
          <div className="amy-joined-row">
            <input
              id="co-card-number"
              className={`amy-joined-input amy-card-number${numberFlag?.tone === "rose" ? " is-rose" : ""}${pulse === "card-number" ? " is-pulse" : ""}`}
              aria-label="Card number"
              aria-invalid={numberFlag ? true : undefined}
              aria-describedby={message || declined ? "co-card-note" : undefined}
              placeholder="Card number"
              inputMode="numeric"
              autoComplete="cc-number"
              value={form.card.number}
              onChange={(e) => update({ card: { number: formatCardNumber(e.target.value) } })}
            />
            {numberFlag?.tone === "rose" ? <ErrorMark /> : <Brands />}
          </div>
          <div className="amy-joined-split">
            <input
              id="co-card-expiry"
              className={`amy-joined-input${pulse === "card-expiry" ? " is-pulse" : ""}`}
              aria-label="Expiry date, month and year"
              aria-invalid={expiryFlag ? true : undefined}
              placeholder="MM / YY"
              inputMode="numeric"
              autoComplete="cc-exp"
              value={form.card.expiry}
              onChange={(e) => update({ card: { expiry: formatExpiry(e.target.value) } })}
            />
            <div className="amy-joined-cvc">
              <input
                id="co-card-cvc"
                className={`amy-joined-input${pulse === "card-cvc" ? " is-pulse" : ""}`}
                aria-label="Security code"
                aria-invalid={cvcFlag ? true : undefined}
                placeholder="CVC"
                inputMode="numeric"
                autoComplete="cc-csc"
                value={form.card.cvc}
                onChange={(e) => update({ card: { cvc: digits(e.target.value).slice(0, 4) } })}
              />
              <CvcIcon />
            </div>
          </div>
        </div>
        {(message || declined) && (
          <p id="co-card-note" className="amy-field-note is-rose">
            {declined ? "Your bank declined this card. Nothing was charged." : message}
          </p>
        )}
      </div>
      <div className="amy-co-pair amy-co-pair-wide">
        <Field
          id="co-card-name"
          label="Name on card"
          value={form.card.name}
          onValue={(name) => update({ card: { name } })}
          autoComplete="cc-name"
          flag={flagFor("card-name", gaps, opts)}
          pulse={pulse === "card-name"}
        />
        <Field
          id="co-card-postcode"
          label="Postcode"
          value={form.card.postcode}
          onValue={(postcode) => update({ card: { postcode } })}
          autoComplete="postal-code"
          flag={flagFor("card-postcode", gaps, opts)}
          pulse={pulse === "card-postcode"}
        />
      </div>
      <p className="amy-co-love-note">The name is filled in from your contact details.</p>
    </div>
  )
}

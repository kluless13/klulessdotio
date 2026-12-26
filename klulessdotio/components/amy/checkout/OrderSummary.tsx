"use client"

import { useState } from "react"
import { BagRows } from "../cart/BagRows"
import { orderLine, orderTitle } from "../cart/lines"
import { cartTotal } from "../cart/store"
import { findProduct, formatPrice } from "../data/catalog"
import { AMY_EMAIL } from "../data/site"
import { DeclinedNote, PayButton, PayHint } from "./PayButton"
import type { Checkout } from "./useCheckout"
import "@/app/amy/styles/checkout-order.css"

const ICON = { fill: "none", stroke: "#CFC8D9", strokeLinecap: "round", strokeLinejoin: "round" } as const

function Reassurance({ hasGuides, hasReadings }: { hasGuides: boolean; hasReadings: boolean }) {
  return (
    <ul className="amy-co-reassure">
      {hasReadings && (
        <li>
          <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" {...ICON} strokeWidth="1.5">
            <path d="M12 3l2.4 5.6 6 .5-4.6 4 1.4 5.9L12 16l-5.2 3 1.4-5.9-4.6-4 6-.5z" />
          </svg>
          Amy reads and writes every chart herself
        </li>
      )}
      {hasGuides && (
        <li>
          <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" {...ICON} strokeWidth="1.7">
            <path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M5 19.5h14" />
          </svg>
          Guides download right after you pay
        </li>
      )}
      <li>
        <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" {...ICON} strokeWidth="1.6">
          <rect x="3.5" y="5.5" width="17" height="13" rx="2.5" />
          <path d="M4 7l8 6 8-6" />
        </svg>
        <span>
          Questions? <a href={`mailto:${AMY_EMAIL}`}>{AMY_EMAIL}</a>
        </span>
      </li>
    </ul>
  )
}

/** Demo code field: there are no real codes yet, so it says so kindly */
function CodeField() {
  const [code, setCode] = useState("")
  const [tried, setTried] = useState(false)
  return (
    <form
      className="amy-co-code"
      onSubmit={(event) => {
        event.preventDefault()
        setTried(code.trim().length > 0)
      }}
    >
      <div className="amy-co-code-row">
        <label htmlFor="co-code" className="amy-sr">
          Gift or discount code
        </label>
        <input
          id="co-code"
          className="amy-input amy-input-code"
          placeholder="Gift or discount code"
          value={code}
          onChange={(e) => {
            setCode(e.target.value)
            setTried(false)
          }}
          aria-describedby={tried ? "co-code-note" : undefined}
        />
        <button type="submit" className="amy-co-apply">
          Apply
        </button>
      </div>
      {tried && (
        <p id="co-code-note" className="amy-field-note is-rose" role="status">
          That code isn&apos;t one Amy knows.
        </p>
      )}
    </form>
  )
}

/** Your order: editable items with a trash each, code, totals, a second Pay button and reassurance */
export function OrderSummary({ co }: { co: Checkout }) {
  const total = formatPrice(cartTotal(co.cart))
  const withPartner = co.needs.partner && co.form.withPartner
  return (
    <aside className="amy-co-order" aria-labelledby="co-order-title">
      <h2 id="co-order-title" className="amy-h3">
        Your order
      </h2>
      <BagRows
        keys={co.cart}
        variant="order"
        lineFor={(key) => orderLine(key, withPartner)}
        titleFor={(key) => orderTitle(key, findProduct(key)?.title ?? key)}
      />
      <CodeField />
      <div className="amy-co-totals">
        <p className="amy-co-subtotal">
          <span>Subtotal</span>
          <span>{total}</span>
        </p>
        <p className="amy-co-total">
          <span>Total</span>
          <span className="amy-co-total-sum">{total}</span>
        </p>
      </div>
      {co.status === "declined" && <DeclinedNote />}
      <PayHint co={co} align="start" />
      <PayButton co={co} />
      <Reassurance hasGuides={co.cart.some((key) => key.startsWith("guide:"))} hasReadings={co.needs.birth} />
    </aside>
  )
}

"use client"

import { useEffect, useState } from "react"
import { orderTitle } from "../cart/lines"
import { ProductThumb } from "../cart/ProductThumb"
import { findProduct } from "../data/catalog"
import { CheckIcon } from "../icons"
import { DateField } from "./DateField"
import { Field } from "./Field"
import { PartnerBlock } from "./PartnerBlock"
import { PlaceField } from "./PlaceField"
import { StateBadge } from "./StateBadge"
import { flagFor } from "./flags"
import { formatBorn, saveHint } from "./format"
import { sectionStatus } from "./rules"
import type { Checkout } from "./useCheckout"
import "@/app/amy/styles/checkout-birth.css"

function MeSummary({ co, onEdit }: { co: Checkout; onEdit: () => void }) {
  const { form } = co
  const who = form.contact.name.trim() ? `Me, ${form.contact.name.trim()}` : "Me"
  const rows = [
    ["Chart for", who],
    ["Born", formatBorn(form.me.birthDate, form.me.birthTime)],
    ["Place", form.me.birthPlace],
  ]
  return (
    <div className="amy-co-summary">
      <dl className="amy-co-summary-list">
        {rows.map(([term, value]) => (
          <div key={term}>
            <dt>{term}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <button id="co-me-edit" type="button" className="amy-text-btn" onClick={onEdit} aria-label="Edit your birth details">
        Edit
      </button>
    </div>
  )
}

function MeFields({ co, onDone, canFold }: { co: Checkout; onDone: () => void; canFold: boolean }) {
  const { form, gaps, attempted, needs, update, pulse } = co
  const opts = { sectionState: sectionStatus(form, needs, "birth", attempted).state, attempted }
  const hint = saveHint(form.me.birthDate, form.me.birthPlace)
  return (
    <div className="amy-co-summary amy-co-me">
      <div className="amy-co-me-grid">
        <DateField
          id="co-me-date"
          label="Birth date"
          value={form.me.birthDate}
          onValue={(birthDate) => update({ me: { birthDate } })}
          flag={flagFor("me-date", gaps, opts)}
          pulse={pulse === "me-date"}
        />
        <Field
          id="co-me-time"
          label="Birth time"
          size="sm"
          value={form.me.birthTime}
          onValue={(birthTime) => update({ me: { birthTime } })}
          placeholder="Not sure"
          autoComplete="off"
        />
        <PlaceField
          id="co-me-place"
          label="Birth place"
          className="amy-co-wide"
          value={form.me.birthPlace}
          onValue={(birthPlace) => update({ me: { birthPlace } })}
          flag={flagFor("me-place", gaps, opts)}
          pulse={pulse === "me-place"}
        />
      </div>
      <div className="amy-co-save">
        {canFold ? (
          <>
            <p className="amy-co-save-note">Birth time is optional.</p>
            <button type="button" className="amy-save-btn" onClick={onDone}>
              <CheckIcon size={16} />
              Save details
            </button>
          </>
        ) : (
          <p className="amy-co-save-note is-waiting">
            <span className="amy-dot amy-dot-ring" aria-hidden="true" />
            {hint}
          </p>
        )}
      </div>
    </div>
  )
}

function UsedFor({ keys }: { keys: readonly string[] }) {
  const readings = keys.filter((key) => key.startsWith("reading:"))
  return (
    <div className="amy-co-used">
      <p className="amy-label">Used for</p>
      <ul className="amy-chips">
        {readings.map((key) => (
          <li key={key} className="amy-chip">
            <ProductThumb productKey={key} size={22} radius={6} />
            {orderTitle(key, findProduct(key)?.title ?? key)}
            <CheckIcon size={14} className="amy-chip-tick" />
          </li>
        ))}
      </ul>
    </div>
  )
}

/** Your birth details: entered once, shared by every reading. Folds into a summary with Edit once complete. */
export function BirthSection({ co }: { co: Checkout }) {
  const { form, needs, attempted, ready } = co
  const status = sectionStatus(form, needs, "birth", attempted)
  const meComplete = Boolean(form.me.birthDate.trim() && form.me.birthPlace.trim())
  const [editing, setEditing] = useState(false)

  // Fold once the saved details arrive complete; open the fields when they don't
  useEffect(() => {
    if (ready) setEditing(!meComplete)
    // Only on first load: after that the person decides
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready])

  const showFields = editing || !meComplete

  // Fold to the summary and keep keyboard focus on it, on the Edit button
  const save = () => {
    setEditing(false)
    setTimeout(() => document.getElementById("co-me-edit")?.focus({ preventScroll: true }), 0)
  }

  return (
    <section className={`amy-co-card amy-co-birth${status.state === "needs" ? " is-amber" : ""}`} aria-labelledby="co-birth-title">
      <div className="amy-co-head amy-co-head-top">
        <div className="amy-co-head-text">
          <h2 id="co-birth-title" className="amy-h3">
            Your birth details
          </h2>
          <p className="amy-co-note">Entered once, used for every reading in your order.</p>
        </div>
        <StateBadge state={status.state} left={status.left} />
      </div>
      {showFields ? <MeFields co={co} canFold={meComplete} onDone={save} /> : <MeSummary co={co} onEdit={() => setEditing(true)} />}
      <UsedFor keys={co.cart} />
      {needs.partner && <PartnerBlock co={co} />}
    </section>
  )
}

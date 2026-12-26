"use client"

import { useRouter } from "next/navigation"
import { useEffect, useState, type FormEvent } from "react"
import { AddToBag } from "../cart/AddToBag"
import { readDetails, saveDetails, type BirthDetails } from "../cart/details"
import { addItem } from "../cart/store"
import { DateField, type FieldSkin } from "../checkout/DateField"
import type { Flag } from "../checkout/Field"
import { PlaceField } from "../checkout/PlaceField"
import { formatPrice } from "../data/catalog"
import type { Reading } from "../data/readings"
import { BASE } from "../data/site"
import { ArrowIcon } from "../icons"
import { Field } from "./Field"
import {
  EMPTY_BOOKING,
  firstError,
  toBirthIso,
  validateBooking,
  type BookingErrors,
  type BookingField,
  type BookingInput,
} from "./validate"

/** Checkout's calendar and place suggestions, drawn as the ticket's own boxes (readings-hero.css) */
const TICKET_SKIN: FieldSkin = { field: "rh-field rh-pick", label: "rh-label", input: "rh-input", note: "rh-error" }

const flagFor = (error: string | undefined): Flag => (error ? { tone: "rose", text: error } : null)

/** Every field's box has id "book-<field>", the date's button included, so the first one with an error can take focus */
const fieldId = (field: BookingField) => `book-${field}`

/** Saved for checkout. Email and focus ride along so checkout can use them if it wants; BirthDetails readers ignore them. */
type SavedDetails = BirthDetails & { email: string; focus: string }

/** The booking form inside a reading page's hero. "Buy now" checks the details, keeps them for checkout, puts the reading in the bag and goes to checkout. */
export function BookingForm({ reading }: { reading: Reading }) {
  const router = useRouter()
  const productKey = `reading:${reading.id}`
  const [form, setForm] = useState<BookingInput>(EMPTY_BOOKING)
  const [errors, setErrors] = useState<BookingErrors>({})
  const [tried, setTried] = useState(false)

  // Start from details typed on another reading page or at checkout, if any. Older saves kept the date as "14 / 04 / 1996".
  useEffect(() => {
    const saved = readDetails()
    setForm((current) => ({ ...current, ...saved, birthDate: toBirthIso(saved.birthDate) }))
  }, [])

  const update = (patch: Partial<BookingInput>) => {
    const next = { ...form, ...patch }
    setForm(next)
    // After a first try, errors clear as soon as a field is fixed
    if (tried) setErrors(validateBooking(next).errors)
  }

  const bind = (field: BookingField) => ({
    id: fieldId(field),
    value: form[field],
    error: errors[field],
    onChange: (value: string) => update({ [field]: value }),
  })

  // The calendar and the place suggestions take the same value, error and id, as a rose flag
  const bindPicker = (field: "birthDate" | "birthPlace") => ({
    id: fieldId(field),
    value: form[field],
    flag: flagFor(errors[field]),
    onValue: (value: string) => update({ [field]: value }),
    skin: TICKET_SKIN,
  })

  const buyNow = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setTried(true)
    const result = validateBooking(form)
    setErrors(result.errors)
    if (!result.ok) {
      const first = firstError(result.errors)
      if (first) document.getElementById(fieldId(first))?.focus()
      return
    }
    const saved: SavedDetails = { ...result.details, email: form.email.trim(), focus: form.focus.trim() }
    saveDetails(saved)
    addItem(productKey)
    router.push(`${BASE}/checkout`)
  }

  const hasErrors = Object.keys(errors).length > 0

  return (
    <form className="rh-form" onSubmit={buyNow} noValidate aria-label={`Book ${reading.title}`}>
      <div className="rh-fields">
        <Field {...bind("name")} label="Your name" placeholder="First and last name" autoComplete="name" />
        <Field
          {...bind("email")}
          label="Email for your reading"
          placeholder="you@email.com"
          type="email"
          autoComplete="email"
          inputMode="email"
        />
      </div>
      <div className="rh-fields">
        <DateField {...bindPicker("birthDate")} label="Birth date" />
        <Field
          {...bind("birthTime")}
          label="Birth time"
          placeholder={form.timeUnknown ? "Not sure" : "As exact as you can"}
          disabled={form.timeUnknown}
          aside={
            <label className="rh-check">
              <input type="checkbox" checked={form.timeUnknown} onChange={(event) => update({ timeUnknown: event.target.checked })} />
              <span className="rh-check-box" aria-hidden="true" />I don&apos;t know my birth time
            </label>
          }
        />
      </div>
      <PlaceField {...bindPicker("birthPlace")} label="Birth place" />
      <div className="rh-field">
        <label htmlFor="book-focus" className="rh-label">
          Anything you want Amy to focus on
        </label>
        <textarea
          id="book-focus"
          name="focus"
          className="rh-input rh-textarea"
          placeholder="Optional"
          value={form.focus}
          onChange={(event) => update({ focus: event.target.value })}
        />
      </div>
      <p className="rh-summary" aria-live="polite">
        {hasErrors && (
          <>
            <span className="rh-summary-dot" aria-hidden="true" />
            Fill in the details marked above.
          </>
        )}
      </p>
      <div className="rh-buttons">
        <AddToBag productKey={productKey} size="lg" label="Add to cart" />
        <button type="submit" className="amy-btn rh-buy">
          Buy now · {formatPrice(reading.price)}
          <ArrowIcon />
        </button>
      </div>
    </form>
  )
}

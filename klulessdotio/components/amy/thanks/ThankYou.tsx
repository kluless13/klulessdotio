"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { orderTitle } from "../cart/lines"
import { ProductThumb } from "../cart/ProductThumb"
import { paidWithLine, readLastOrder, readNotes, saveNote, type LastOrder, type OrderItem } from "../checkout/order"
import { AMY_EMAIL, BASE, DELIVERY_DAYS } from "../data/site"
import { NoteRow } from "./NoteRow"
import { readingsSentence } from "./words"
import "@/app/amy/styles/thanks.css"

function GuideRow({ item }: { item: OrderItem }) {
  const [tried, setTried] = useState(false)
  return (
    <li className="amy-ty-guide">
      <ProductThumb productKey={item.key} size={56} />
      <div className="amy-ty-guide-text">
        <p className="amy-ty-guide-title">{item.title}</p>
        <p className="amy-co-love-note" role={tried ? "status" : undefined}>
          {tried ? "This is a demo, so there's no file yet." : "Ready now. The link is in your email too."}
        </p>
      </div>
      <button type="button" className="amy-btn amy-btn-ivory amy-btn-sm amy-ty-download" onClick={() => setTried(true)}>
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          aria-hidden="true"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2v-2M7 11l5 5l5 -5M12 4v12" />
        </svg>
        Download
      </button>
    </li>
  )
}

function ReadingsBox({ order }: { order: LastOrder }) {
  return (
    <div className="amy-ty-readings">
      <p className="amy-ty-readings-head">
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          aria-hidden="true"
          fill="none"
          stroke="#C9B6F2"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M3 7a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v10a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-10zM3 7l9 6l9 -6" />
        </svg>
        Your readings arrive by email within {DELIVERY_DAYS} days
      </p>
      <p className="amy-ty-readings-text">
        {readingsSentence(
          order.items.map((i) => i.key),
          order.partnerName,
        )}
      </p>
    </div>
  )
}

function Notes({ order, readings }: { order: LastOrder; readings: OrderItem[] }) {
  const [notes, setNotes] = useState<Record<string, string>>({})
  useEffect(() => setNotes(readNotes(order.number)), [order.number])
  return (
    <div className="amy-ty-notes">
      <div className="amy-ty-notes-head">
        <h3 className="amy-ty-notes-title">Anything Amy should look at?</h3>
        <p className="amy-co-note">Optional. Add a note before she starts writing.</p>
      </div>
      <ul className="amy-ty-note-list">
        {readings.map((item) => (
          <li key={item.key}>
            <NoteRow
              productKey={item.key}
              title={orderTitle(item.key, item.title)}
              note={notes[item.key] ?? ""}
              onSave={(text) => {
                saveNote(order.number, item.key, text)
                setNotes(readNotes(order.number))
              }}
            />
          </li>
        ))}
      </ul>
    </div>
  )
}

function NoOrder() {
  return (
    <div className="amy-ty-col">
      <h1 className="amy-ty-title">Nothing to show here</h1>
      <p className="amy-ty-lede">There&apos;s no recent order in this browser.</p>
      <Link href={BASE} className="amy-ty-back">
        Back to the site
      </Link>
    </div>
  )
}

/** Thank you (Paper "Page · Thank you"): what happens next, notes for Amy, and the receipt line. Read from this tab only. */
export function ThankYou() {
  const [order, setOrder] = useState<LastOrder | null | undefined>(undefined)
  useEffect(() => setOrder(readLastOrder()), [])
  // Arriving from checkout, the check glided in from the payment screen; let later visits pop it again
  useEffect(() => {
    const timer = window.setTimeout(() => document.documentElement.classList.remove("amy-from-pay"), 1500)
    return () => window.clearTimeout(timer)
  }, [])

  if (order === undefined) return null
  if (order === null) return <NoOrder />

  const guides = order.items.filter((i) => i.key.startsWith("guide:"))
  const readings = order.items.filter((i) => i.key.startsWith("reading:"))

  return (
    <div className="amy-ty-col">
      <span className="amy-ty-tick" aria-hidden="true" data-vt-tick="">
        <svg
          width="28"
          height="28"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#241B33"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M5 12.5l4.5 4.5l9.5 -10" />
        </svg>
      </span>
      <h1 className="amy-ty-title">Thank you, {order.firstName}</h1>
      <p className="amy-ty-lede">Your order is confirmed. A receipt is on its way to {order.email}.</p>

      <section className="amy-ty-card" aria-labelledby="ty-next">
        <h2 id="ty-next" className="amy-h3">
          What happens next
        </h2>
        {guides.length > 0 && (
          <ul className="amy-ty-guides">
            {guides.map((item) => (
              <GuideRow key={item.key} item={item} />
            ))}
          </ul>
        )}
        {readings.length > 0 && <ReadingsBox order={order} />}
        {readings.length > 0 && <Notes order={order} readings={readings} />}
      </section>

      <div className="amy-ty-foot">
        <p>{paidWithLine(order)}</p>
        <p>
          Questions? <a href={`mailto:${AMY_EMAIL}`}>{AMY_EMAIL}</a>
        </p>
        <Link href={BASE} className="amy-ty-back">
          Back to the site
        </Link>
      </div>
    </div>
  )
}

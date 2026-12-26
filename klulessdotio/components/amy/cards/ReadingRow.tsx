import Link from "next/link"
import "@/app/amy/styles/cards-readings.css"
import "@/app/amy/styles/cards-readings-mini.css"
import { AddToBag } from "../cart/AddToBag"
import { formatPrice } from "../data/catalog"
import { getReadingPage } from "../data/reading-pages"
import type { Reading } from "../data/readings"
import { ArrowIcon } from "../icons"

/** Wide list row with the reading's glow (Guides "Go deeper", About): picture, name and line, price, bag button, then Book. */
export function ReadingRow({ reading }: { reading: Reading }) {
  const page = getReadingPage(reading.id)
  return (
    <article className="amy-rrow" data-reading={reading.id}>
      <img
        className="amy-rc-thumb"
        src={page.thumb}
        alt=""
        loading="lazy"
        decoding="async"
        data-fan={reading.id === "tarot" ? "" : undefined}
      />
      <div className="amy-rrow-text">
        <h3 className="amy-rc-name">{reading.title}</h3>
        <p className="amy-rrow-line">{page.rowLine}</p>
      </div>
      <p className="amy-rc-price">{formatPrice(reading.price)}</p>
      <div className="amy-rc-actions">
        <AddToBag productKey={`reading:${reading.id}`} size="md" />
        <Link href={reading.href} className="amy-btn amy-btn-ivory amy-btn-sm amy-rc-book" aria-label={`Book ${reading.title}`}>
          Book
          <ArrowIcon size={14} />
        </Link>
      </div>
    </article>
  )
}

import Link from "next/link"
import "@/app/amy/styles/cards-readings.css"
import { AddToBag } from "../cart/AddToBag"
import { formatPrice } from "../data/catalog"
import type { Reading } from "../data/readings"
import { ArrowIcon } from "../icons"

/** Full glow reading card (Home grid): the reading's glow fills the card, its line-light art on top. Bag button before Book. */
export function ReadingCard({ reading }: { reading: Reading }) {
  return (
    <article className="amy-rcard" data-reading={reading.id}>
      <div className="amy-rcard-art">
        <img src={reading.art} alt="" loading="lazy" decoding="async" data-vt-art="" />
      </div>
      <div className="amy-rcard-body">
        <h3 className="amy-rc-name">{reading.title}</h3>
        <p className="amy-rcard-line">{reading.line}</p>
        <div className="amy-rcard-foot">
          <p className="amy-rc-price">{formatPrice(reading.price)}</p>
          <div className="amy-rc-actions">
            <AddToBag productKey={`reading:${reading.id}`} size="sm" />
            <Link href={reading.href} className="amy-btn amy-btn-ivory amy-btn-sm amy-rc-book" aria-label={`Book ${reading.title}`}>
              Book
              <ArrowIcon size={15} />
            </Link>
          </div>
        </div>
      </div>
      <span className="amy-rc-notch amy-rc-notch-a" aria-hidden="true" />
      <span className="amy-rc-notch amy-rc-notch-b" aria-hidden="true" />
    </article>
  )
}

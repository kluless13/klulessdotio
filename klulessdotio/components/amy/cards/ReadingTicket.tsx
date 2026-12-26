import Link from "next/link"
import "@/app/amy/styles/cards-readings.css"
import "@/app/amy/styles/cards-readings-mini.css"
import { AddToBag } from "../cart/AddToBag"
import { formatPrice } from "../data/catalog"
import { getReadingPage } from "../data/reading-pages"
import type { Reading } from "../data/readings"
import { ArrowIcon } from "../icons"

type Props = { reading: Reading; variant?: "wide" | "compact" }

const bookLabel = (reading: Reading) => `Book ${reading.title}`

/** Reading ticket. "wide" is the Readings page ticket with the art on the left; "compact" is the small ticket under "Other readings" and "Pairs well with". */
export function ReadingTicket({ reading, variant = "wide" }: Props) {
  return variant === "compact" ? <CompactTicket reading={reading} /> : <WideTicket reading={reading} />
}

function WideTicket({ reading }: { reading: Reading }) {
  const page = getReadingPage(reading.id)
  return (
    <article className="amy-rticket" data-reading={reading.id}>
      <img className="amy-rticket-art" src={reading.art} alt="" loading="lazy" decoding="async" data-vt-art="" />
      <div className="amy-rticket-body">
        <div className="amy-rticket-text">
          <h2 className="amy-rc-name">{reading.title}</h2>
          <p className="amy-rticket-desc">{page.description}</p>
          <dl className="amy-rticket-facts">
            <div>
              <dt>You send</dt>
              <dd>{page.send}</dd>
            </div>
            <div>
              <dt>You get</dt>
              <dd>{page.get}</dd>
            </div>
          </dl>
        </div>
        <div className="amy-rticket-foot">
          <p className="amy-rc-price">{formatPrice(reading.price)}</p>
          <div className="amy-rc-actions">
            <AddToBag productKey={`reading:${reading.id}`} size="md" />
            <Link href={reading.href} className="amy-btn amy-btn-ivory amy-rc-book amy-rticket-book" aria-label={bookLabel(reading)}>
              Book
              <ArrowIcon />
            </Link>
          </div>
        </div>
      </div>
      <span className="amy-rc-notch amy-rc-notch-a" aria-hidden="true" />
      <span className="amy-rc-notch amy-rc-notch-b" aria-hidden="true" />
    </article>
  )
}

function CompactTicket({ reading }: { reading: Reading }) {
  const page = getReadingPage(reading.id)
  return (
    <article className="amy-rmini" data-reading={reading.id}>
      <div className="amy-rmini-top">
        <img
          className="amy-rc-thumb"
          src={page.thumb}
          alt=""
          loading="lazy"
          decoding="async"
          data-fan={reading.id === "tarot" ? "" : undefined}
        />
        <div className="amy-rmini-text">
          <h3 className="amy-rc-name">{page.ticketName}</h3>
          <p className="amy-rmini-line">{page.ticketLine}</p>
        </div>
      </div>
      <div className="amy-rmini-foot">
        <p className="amy-rc-price">{formatPrice(reading.price)}</p>
        <div className="amy-rc-actions">
          <AddToBag productKey={`reading:${reading.id}`} size="sm" />
          <Link href={reading.href} className="amy-btn amy-btn-ivory amy-rc-book amy-rmini-book" aria-label={bookLabel(reading)}>
            Book
            <ArrowIcon size={14} />
          </Link>
        </div>
      </div>
      <span className="amy-rc-notch amy-rc-notch-a" aria-hidden="true" />
      <span className="amy-rc-notch amy-rc-notch-b" aria-hidden="true" />
    </article>
  )
}

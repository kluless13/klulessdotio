import Link from "next/link"
import { getReadingPage } from "../data/reading-pages"
import type { Reading } from "../data/readings"
import { BASE } from "../data/site"
import { BookingForm } from "./BookingForm"

/** The reading page's hero ticket: the art on the left, the booking form on the right, all on the reading's own glow. */
export function ReadingHero({ reading }: { reading: Reading }) {
  const page = getReadingPage(reading.id)
  return (
    <section className="amy-wrap rh" aria-labelledby="reading-title">
      <nav aria-label="Breadcrumb" className="rh-crumbs">
        <Link href={`${BASE}/readings`}>Readings</Link>
        <span aria-hidden="true"> / </span>
        <span aria-current="page">{reading.title}</span>
      </nav>
      <div className="rh-ticket" data-page={reading.id}>
        <div className="rh-art">
          <img src={reading.art} alt="" fetchPriority="high" decoding="async" data-vt-hero-art="" />
        </div>
        <div className="rh-body">
          <div className="rh-text">
            <h1 id="reading-title" className="rh-title">
              {reading.title}
            </h1>
            <p className="rh-desc">{page.description}</p>
            <p className="rh-delivery">{page.delivery}</p>
          </div>
          <BookingForm reading={reading} />
        </div>
      </div>
    </section>
  )
}

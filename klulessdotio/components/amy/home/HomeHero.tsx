import Link from "next/link"
import { BASE } from "../data/site"

/** Home hero: the pitch, with the shooting-star sky behind it (the sky comes from PageShell). */
export function HomeHero() {
  return (
    <section className="amy-wrap home-hero" aria-labelledby="home-title">
      <div className="home-pitch">
        <h1 id="home-title" className="amy-display home-title">
          Personal astrology readings, written for your chart
        </h1>
        <p className="amy-lede">Birth chart, love and tarot readings by Amy Demure, sent to you by email. From $135.</p>
        <div className="home-hero-buttons">
          <Link href={`${BASE}/readings`} className="amy-btn amy-btn-nebula">
            Book a reading
          </Link>
          <Link href={`${BASE}/guides`} className="amy-btn amy-btn-ivory">
            Browse guides
          </Link>
        </div>
      </div>
    </section>
  )
}

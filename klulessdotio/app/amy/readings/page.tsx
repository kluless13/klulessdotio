import type { Metadata } from "next"
import { PageShell } from "@/components/amy/PageShell"
import { ReadingTicket } from "@/components/amy/cards/ReadingTicket"
import { READINGS } from "@/components/amy/data/readings"
import { BeforeYouBook } from "@/components/amy/readings/BeforeYouBook"
import { RelatedGuides } from "@/components/amy/readings/RelatedGuides"
import "../styles/readings.css"

const INTRO = "Each reading is written by Amy from your birth chart and sent to you by email. Pick the one that fits your question."

export const metadata: Metadata = {
  title: { absolute: "Readings: Amy Demure" },
  description: INTRO,
}

export default function ReadingsPage() {
  return (
    <PageShell>
      <div className="amy-wrap rd-title">
        <h1 className="amy-title">Readings</h1>
        <p className="amy-lede">{INTRO}</p>
      </div>
      <section className="amy-wrap rd-section" aria-label="All readings">
        <ul className="rd-tickets">
          {READINGS.map((reading) => (
            <li key={reading.id}>
              <ReadingTicket reading={reading} variant="wide" />
            </li>
          ))}
        </ul>
      </section>
      <BeforeYouBook />
      <RelatedGuides id="not-ready" title="Not ready to book?" intro="Start with the guide to your sign, $25." />
    </PageShell>
  )
}

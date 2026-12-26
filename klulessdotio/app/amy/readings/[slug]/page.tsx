import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { PageShell } from "@/components/amy/PageShell"
import { getReadingPage } from "@/components/amy/data/reading-pages"
import { READINGS, findReading } from "@/components/amy/data/readings"
import { OtherReadings } from "@/components/amy/readings/OtherReadings"
import { ReadingCovers } from "@/components/amy/readings/ReadingCovers"
import { ReadingHero } from "@/components/amy/readings/ReadingHero"
import { RelatedGuides } from "@/components/amy/readings/RelatedGuides"
import "../../styles/readings.css"
import "../../styles/readings-themes.css"
import "../../styles/readings-hero.css"

type Props = { params: { slug: string } }

export const dynamicParams = false

export function generateStaticParams() {
  return READINGS.map((reading) => ({ slug: reading.id }))
}

export function generateMetadata({ params }: Props): Metadata {
  const reading = findReading(params.slug)
  if (!reading) return {}
  return {
    title: { absolute: `${reading.title}: Amy Demure` },
    description: getReadingPage(reading.id).description,
  }
}

export default function ReadingPage({ params }: Props) {
  const reading = findReading(params.slug)
  if (!reading) notFound()
  return (
    <PageShell>
      <ReadingHero reading={reading} />
      <ReadingCovers reading={reading} />
      <OtherReadings current={reading} />
      <RelatedGuides id="guides-first" title="Guides to read first" intro="Know your sign before your reading arrives. $25 each." />
    </PageShell>
  )
}

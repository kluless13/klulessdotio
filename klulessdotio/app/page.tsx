import type { Metadata } from "next"
import { Site } from "@/components/Site"
import { JsonLd } from "@/components/writing/JsonLd"
import { personJsonLd, websiteJsonLd } from "@/lib/writing/seo"

import { SITE_DESCRIPTION } from "@/lib/content"

// Bing flags titles under about 50 characters as too short; this one is 58
const TITLE = "Angad Maniyambath: Head of AI at Truflation, writing on AI"

export const metadata: Metadata = {
  title: TITLE,
  alternates: { canonical: "https://1tx.dev" },
  openGraph: { title: TITLE, description: SITE_DESCRIPTION, url: "https://1tx.dev", siteName: "1tx.dev", type: "website", images: [{ url: "/og.png", width: 1200, height: 630, alt: "Hi, I'm Angad." }] },
  twitter: { card: "summary_large_image", title: TITLE, description: SITE_DESCRIPTION, creator: "@onetrillionx", images: ["/og.png"] },
}

export default function Home() {
  return (
    <>
      <JsonLd data={personJsonLd()} />
      <JsonLd data={websiteJsonLd()} />
      <Site />
    </>
  )
}

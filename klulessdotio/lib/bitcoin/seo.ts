import type { Metadata } from "next"
import { SITE_URL } from "@/lib/site"
import { breadcrumbJsonLd, pageMetadata } from "@/lib/writing/seo"
import { FAQ, UPDATED } from "./copy"

const PATH = "/bitcoin-quantum"
const URL = `${SITE_URL}${PATH}`
const HEADLINE = "Can quantum computers break Bitcoin?"
const PUBLISHED = "2026-12-13"

export const TITLE = `${HEADLINE} · Angad Maniyambath`
export const DESCRIPTION =
  "How Bitcoin's keys work, drawn on a circle, and what a quantum computer could break: signatures, not hashes. With an address checker. Updated December 2026."

/** The shared page metadata, minus the site-wide /og.png, so the route's own opengraph-image is the share picture. */
export function bitcoinMetadata(): Metadata {
  const base = pageMetadata(PATH, TITLE, DESCRIPTION)
  return {
    ...base,
    openGraph: { title: TITLE, description: DESCRIPTION, url: URL, siteName: "1tx.dev", type: "article", publishedTime: PUBLISHED, modifiedTime: UPDATED },
    twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
  }
}

export function techArticleJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: HEADLINE,
    description: DESCRIPTION,
    url: URL,
    datePublished: PUBLISHED,
    dateModified: UPDATED,
    inLanguage: "en",
    about: ["Bitcoin", "Quantum computing", "Elliptic curve cryptography"],
    author: { "@type": "Person", "@id": `${SITE_URL}/#angad`, name: "Angad Maniyambath", url: SITE_URL },
  }
}

export function faqJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
  }
}

export function breadcrumbs() {
  return breadcrumbJsonLd([
    { name: "Home", url: `${SITE_URL}/` },
    { name: HEADLINE, url: URL },
  ])
}

import type { Metadata, Viewport } from "next"
import type { ReactNode } from "react"
import { EB_Garamond, Inter_Tight } from "next/font/google"
import { ShootingStar } from "@/components/amy/ShootingStar"
import { PageTransitions } from "@/components/amy/motion/PageTransitions"
import { SiteChrome } from "@/components/amy/SiteChrome"
import { CONCEPT_URL } from "@/components/amy/data/site"
import "./styles/base.css"
import "./styles/chrome.css"

const garamond = EB_Garamond({ subsets: ["latin"], weight: ["500"], variable: "--font-amy-serif", display: "swap" })
const interTight = Inter_Tight({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-amy-sans", display: "swap" })

const TITLE = "Amy Demure: personal astrology readings"
const DESCRIPTION = "Birth chart, love and tarot readings written for your chart by Amy Demure, sent to you by email. A redesign concept."

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  // A concept for someone else's site: shareable by link, kept out of search
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: CONCEPT_URL,
    siteName: "Amy Demure concept",
    type: "website",
    images: [{ url: "/amy/sky-home.webp", alt: "A night sky with a shooting star" }],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: ["/amy/sky-home.webp"] },
}

export const viewport: Viewport = { themeColor: "#17131E" }

/** Amy's concept, kept apart from 1tx.dev's own look: its own fonts, colours and night sky */
export default function AmyLayout({ children }: { children: ReactNode }) {
  return (
    <div className={`amy ${garamond.variable} ${interTight.variable}`}>
      <ShootingStar />
      <PageTransitions />
      <SiteChrome />
      {children}
    </div>
  )
}

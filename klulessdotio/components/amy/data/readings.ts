import { BASE } from "./site"

/** Amy's written readings. Prices and lines come from the Paper designs; detail copy is filled in by the reading pages. */

export type ReadingId = "birth-chart" | "love" | "questions" | "tarot" | "2027"

export type Reading = {
  id: ReadingId
  title: string
  /** Short name for rows, chips and the cart */
  short: string
  price: number
  line: string
  href: string
  /** Line-light art with no background, under public/amy */
  art: string
  /** The reading's own glow, under public/amy */
  glow: string
  /** Only Love astrology can include a partner's chart */
  partner: boolean
}

export const READINGS: readonly Reading[] = [
  {
    id: "birth-chart",
    title: "Birth chart reading",
    short: "Birth chart",
    price: 199,
    line: "An in-depth analysis of your whole life chart.",
    href: `${BASE}/readings/birth-chart`,
    art: "/amy/art-birth.webp",
    glow: "/amy/glow-birth.webp",
    partner: false,
  },
  {
    id: "love",
    title: "Love astrology reading",
    short: "Love astrology",
    price: 140,
    line: "An in-depth analysis of love in your chart.",
    href: `${BASE}/readings/love`,
    art: "/amy/art-love.webp",
    glow: "/amy/glow-love.webp",
    partner: true,
  },
  {
    id: "questions",
    title: "Astrology questions",
    short: "Astrology questions",
    price: 140,
    line: "Your questions, answered from your chart.",
    href: `${BASE}/readings/questions`,
    art: "/amy/art-questions.webp",
    glow: "/amy/glow-questions.webp",
    partner: false,
  },
  {
    id: "tarot",
    title: "Tarot reading",
    short: "Tarot",
    price: 135,
    line: "Ask 4 to 8 questions.",
    href: `${BASE}/readings/tarot`,
    art: "/amy/art-tarot.webp",
    glow: "/amy/glow-tarot.webp",
    partner: false,
  },
  {
    id: "2027",
    title: "Your 2027 report",
    short: "2027 report",
    price: 160,
    line: "A personal report on the year ahead, read from your own chart.",
    href: `${BASE}/readings/2027`,
    art: "/amy/art-2027.webp",
    glow: "/amy/glow-2027.webp",
    partner: false,
  },
]

export function findReading(id: string): Reading | undefined {
  return READINGS.find((reading) => reading.id === id)
}

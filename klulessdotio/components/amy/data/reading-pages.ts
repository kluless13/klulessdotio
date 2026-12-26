import { DELIVERY_DAYS } from "./site"
import type { ReadingId } from "./readings"

/**
 * Copy for each reading's cards and page. Birth chart is the reading Paper designs in full;
 * the other pages reuse its layout. Copy Paper doesn't have yet is marked "Waiting on Amy".
 */

export type Covered = { title: string; body: string }

export type ReadingPage = {
  /** Longer description: Readings page ticket and the reading page hero */
  description: string
  /** "You send" and "You get" on the Readings page ticket */
  send: string
  get: string
  /** Line under the hero description */
  delivery: string
  /** Name and short line on the small "Other readings" / "Pairs well with" ticket */
  ticketName: string
  ticketLine: string
  /** Line on the wide list row ("Go deeper" on Guides) */
  rowLine: string
  /** Small picture for tickets and rows. Tarot uses a three-card fan here, not the six-card art */
  thumb: string
  /** "What Amy reads in your chart": three cards */
  covers: readonly [Covered, Covered, Covered]
}

const by = (what: string) => `${what} by email, within ${DELIVERY_DAYS} days (Amy to confirm)`

export const COVERS_NOTE = "Sample copy until Amy confirms what each reading covers."

export const READING_PAGES: Record<ReadingId, ReadingPage> = {
  "birth-chart": {
    ticketName: "Birth chart reading",
    description: "An in-depth analysis of your whole life chart: who you are, where you are headed, and the patterns that keep repeating.",
    send: "Birth date, time and place",
    get: "A written reading by email",
    delivery: by("A written reading"),
    ticketLine: "Go past your sun sign.",
    rowLine: "Your whole life chart, in depth.",
    thumb: "/amy/art-birth.webp",
    covers: [
      { title: "Your sun, moon and rising", body: "Who you are, what you need, and how others meet you." },
      { title: "Love, work and money", body: "The houses and planets that shape each part of your life." },
      { title: "Patterns and timing", body: "What keeps repeating, and what the coming years bring." },
    ],
  },
  love: {
    ticketName: "Love astrology",
    description: "What your chart says about how you love, what you need from a partner, and the timing ahead for your relationships.",
    send: "Birth details, and a partner's if you like",
    get: "A written reading by email",
    delivery: by("A written reading"),
    ticketLine: "How your chart loves.",
    rowLine: "What your chart says about love.",
    thumb: "/amy/art-love.webp",
    // Waiting on Amy: what the love reading covers
    covers: [
      { title: "How you love", body: "Your Venus, Mars and moon: what draws you in and what you need back." },
      { title: "What you need from a partner", body: "The patterns you bring to every relationship, and why." },
      { title: "Timing for love", body: "The months ahead for meeting someone, or going deeper." },
    ],
  },
  questions: {
    ticketName: "Astrology questions",
    description: "Ask Amy the questions on your mind and get answers read from your chart, one by one.",
    send: "Birth details and your questions",
    get: "A written reading by email",
    delivery: by("A written reading"),
    ticketLine: "Your questions, answered.",
    rowLine: "Your questions, answered from your chart.",
    thumb: "/amy/art-questions.webp",
    // Waiting on Amy: what the questions reading covers
    covers: [
      { title: "Each question, one by one", body: "Every question you send gets its own answer." },
      { title: "Where the answer sits", body: "The houses and planets in your chart that speak to it." },
      { title: "What comes next", body: "The timing around each question, and what to watch for." },
    ],
  },
  tarot: {
    ticketName: "Tarot reading",
    description: "Ask 4 to 8 questions and Amy draws and reads a spread for each one.",
    send: "Your questions",
    get: "A written reading by email",
    delivery: by("A written reading"),
    ticketLine: "Ask 4 to 8 questions.",
    rowLine: "Ask 4 to 8 questions.",
    thumb: "/amy/art-tarot-row.webp",
    // Waiting on Amy: what the tarot reading covers
    covers: [
      { title: "A spread for each question", body: "Amy draws a fresh spread for every question you send." },
      { title: "What the cards say", body: "Each card read in its place, in plain words." },
      { title: "What to do with it", body: "A short note on how to use what came up." },
    ],
  },
  "2027": {
    ticketName: "Your 2027 report",
    description: "The year ahead, read from your own chart: the months to push, the months to rest, and where love and work are heading.",
    send: "Birth date, time and place",
    get: "A month by month report by email",
    delivery: by("A month by month report"),
    ticketLine: "The year ahead.",
    // Waiting on Amy: Paper has no list row line for the 2027 report yet
    rowLine: "The year ahead, month by month.",
    thumb: "/amy/art-2027.webp",
    // Waiting on Amy: what the 2027 report covers
    covers: [
      { title: "The year at a glance", body: "The big themes in your chart for 2027." },
      { title: "Month by month", body: "Which months to push, which to rest, and why." },
      { title: "Love and work", body: "Where your relationships and your work are heading." },
    ],
  },
}

export function getReadingPage(id: ReadingId): ReadingPage {
  return READING_PAGES[id]
}

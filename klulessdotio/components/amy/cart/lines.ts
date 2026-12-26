import { DELIVERY_DAYS } from "../data/site"

/** The small line under each item's title. Words differ between the bag dropdown and checkout, as in Paper. */

export function bagLine(key: string): string {
  return key.startsWith("guide:") ? "Instant download" : `By email in ${DELIVERY_DAYS} days`
}

export function orderLine(key: string, withPartner: boolean): string {
  if (key.startsWith("guide:")) return "Download right after payment"
  if (key === "reading:love" && withPartner) return "You and a partner"
  return "Written by Amy, sent by email"
}

/** Shorter names used at checkout and on the thank-you page, as in Paper ("Your 2027 report", "Love astrology") */
const ORDER_TITLES: Record<string, string> = {
  "reading:birth-chart": "Birth chart reading",
  "reading:2027": "Your 2027 report",
  "reading:love": "Love astrology",
}

export function orderTitle(key: string, fallback: string): string {
  return ORDER_TITLES[key] ?? fallback
}

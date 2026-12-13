import { SITE_URL } from "@/lib/site"

export const ROBOTS_PATH = "/robot-training-data"
export const ROBOTS_URL = `${SITE_URL}${ROBOTS_PATH}`
export const ROBOTS_TITLE = "Who gets paid to teach a robot? A map of robot training data"
export const ROBOTS_PITCH =
  "Household footage from Manila, teleoperators for Japanese stores, capture centres in China. A map of who records robot training data, who buys it, and what the sources can and can't prove."
export const ROBOTS_UPDATED = "2026-12-13"

/** The Substack essay the map belongs to. Left empty until it's published, so the page shows no link. */
export const SUBSTACK_URL: string | null = null

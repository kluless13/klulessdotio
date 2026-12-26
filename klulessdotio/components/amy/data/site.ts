/** Site-wide facts for Amy's concept. Copy waiting on Amy is marked so it's easy to find. */

export const BASE = "/amy"
export const CONCEPT_URL = "https://1tx.dev/amy"

// Confirmed spelling (her designs also show "amystell9", which is wrong)
export const AMY_EMAIL = "amysteil9@gmail.com"

// Waiting on Amy: how long a written reading takes to arrive
export const DELIVERY_DAYS = "X"

export const NAV_LINKS = [
  { href: `${BASE}/readings`, label: "Readings" },
  { href: `${BASE}/guides`, label: "Guides" },
  { href: `${BASE}/about`, label: "About" },
] as const

export const SOCIALS = [
  { name: "Instagram", href: "https://www.instagram.com/" },
  { name: "TikTok", href: "https://www.tiktok.com/" },
  { name: "YouTube", href: "https://www.youtube.com/" },
] as const

/** True when this link is the page being shown, or a page under it */
export function isCurrent(pathname: string | null, href: string): boolean {
  if (!pathname) return false
  return pathname === href || pathname.startsWith(`${href}/`)
}

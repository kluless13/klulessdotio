import { BASE } from "./site"

/** The twelve sun sign guides, $25 each. Glyph paths are drawn on a 100 x 100 box. */

export type Element = "Fire" | "Earth" | "Air" | "Water"

export type Sign = {
  id: string
  name: string
  element: Element
  modality: "Cardinal" | "Fixed" | "Mutable"
  ruler: string
  dates: string
  price: number
  href: string
  /** Each sign's own full glow, under public/amy */
  glow: string
  /** The arrow colour on the sign's "Get guide" button, from Paper's Guides cards */
  accent: string
  /** SVG markup for the glyph on a 100 x 100 box, copied from Paper's Guides cards. Drawn by <Glyph>, which sets the stroke. */
  glyph: string
}

const GUIDE_PRICE = 25

const sign = (s: Omit<Sign, "href" | "glow" | "price">): Sign => ({
  ...s,
  price: GUIDE_PRICE,
  href: `${BASE}/guides/${s.id}`,
  glow: `/amy/glow-${s.id}.webp`,
})

export const SIGNS: readonly Sign[] = [
  sign({
    id: "aries",
    name: "Aries",
    element: "Fire",
    modality: "Cardinal",
    ruler: "Mars",
    dates: "Mar 21 to Apr 19",
    accent: "#B8462F",
    glyph: '<path d="M50 92 L50 46 C50 18 30 12 20 18 C10 24 12 40 22 42 M50 46 C50 18 70 12 80 18 C90 24 88 40 78 42"/>',
  }),
  sign({
    id: "taurus",
    name: "Taurus",
    element: "Earth",
    modality: "Fixed",
    ruler: "Venus",
    dates: "Apr 20 to May 20",
    accent: "#5E6B45",
    glyph: '<circle cx="50" cy="64" r="22"/><path d="M16 18 C22 46 78 46 84 18"/>',
  }),
  sign({
    id: "gemini",
    name: "Gemini",
    element: "Air",
    modality: "Mutable",
    ruler: "Mercury",
    dates: "May 21 to Jun 20",
    accent: "#A98A33",
    glyph: '<path d="M20 14 C40 24 60 24 80 14 M20 86 C40 76 60 76 80 86 M38 21 L38 79 M62 21 L62 79"/>',
  }),
  sign({
    id: "cancer",
    name: "Cancer",
    element: "Water",
    modality: "Cardinal",
    ruler: "The Moon",
    dates: "Jun 21 to Jul 22",
    accent: "#74829A",
    glyph:
      '<circle cx="30" cy="38" r="11"/><path d="M30 27 C46 16 72 18 86 34"/><circle cx="70" cy="62" r="11"/><path d="M70 73 C54 84 28 82 14 66"/>',
  }),
  sign({
    id: "leo",
    name: "Leo",
    element: "Fire",
    modality: "Fixed",
    ruler: "The Sun",
    dates: "Jul 23 to Aug 22",
    accent: "#B86C17",
    glyph: '<circle cx="30" cy="62" r="13"/><path d="M43 62 C43 34 50 16 66 16 C82 16 88 32 78 48 C68 64 62 74 70 84 C74 88 80 88 86 82"/>',
  }),
  sign({
    id: "virgo",
    name: "Virgo",
    element: "Earth",
    modality: "Mutable",
    ruler: "Mercury",
    dates: "Aug 23 to Sep 22",
    accent: "#807454",
    glyph:
      '<path d="M12 24 L12 74 M12 36 C12 20 34 20 34 36 L34 74 M34 36 C34 20 56 20 56 36 L56 84 M56 56 C64 40 88 44 84 62 C80 78 60 76 42 90" stroke-linejoin="round"/>',
  }),
  sign({
    id: "libra",
    name: "Libra",
    element: "Air",
    modality: "Cardinal",
    ruler: "Venus",
    dates: "Sep 23 to Oct 22",
    accent: "#B06A80",
    glyph:
      '<path d="M14 80 L86 80 M14 64 L34 64 C26 56 26 40 34 32 C42 24 58 24 66 32 C74 40 74 56 66 64 L86 64" stroke-linejoin="round"/>',
  }),
  sign({
    id: "scorpio",
    name: "Scorpio",
    element: "Water",
    modality: "Fixed",
    ruler: "Pluto",
    dates: "Oct 23 to Nov 21",
    accent: "#5A2240",
    glyph:
      '<path d="M12 24 L12 74 M12 36 C12 20 34 20 34 36 L34 74 M34 36 C34 20 56 20 56 36 L56 70 C56 82 68 84 84 66 M70 66 L84 66 L84 80" stroke-linejoin="round"/>',
  }),
  sign({
    id: "sagittarius",
    name: "Sagittarius",
    element: "Fire",
    modality: "Mutable",
    ruler: "Jupiter",
    dates: "Nov 22 to Dec 21",
    accent: "#5E45A0",
    glyph: '<path d="M18 82 L82 18 M52 18 L82 18 L82 48 M30 46 L54 70" stroke-linejoin="round"/>',
  }),
  sign({
    id: "capricorn",
    name: "Capricorn",
    element: "Earth",
    modality: "Cardinal",
    ruler: "Saturn",
    dates: "Dec 22 to Jan 19",
    accent: "#4E4840",
    glyph:
      '<path d="M12 22 C22 22 28 32 30 46 M30 70 L30 40 C30 26 50 22 52 38 L52 66 C52 82 70 86 78 76 C86 66 76 54 66 60 C58 66 56 78 48 88" stroke-linejoin="round"/>',
  }),
  sign({
    id: "aquarius",
    name: "Aquarius",
    element: "Air",
    modality: "Fixed",
    ruler: "Uranus",
    dates: "Jan 20 to Feb 18",
    accent: "#2C7D93",
    glyph:
      '<path d="M12 44 L26 32 L40 44 L54 32 L68 44 L82 32 L88 38 M12 70 L26 58 L40 70 L54 58 L68 70 L82 58 L88 64" stroke-linejoin="round"/>',
  }),
  sign({
    id: "pisces",
    name: "Pisces",
    element: "Water",
    modality: "Mutable",
    ruler: "Neptune",
    dates: "Feb 19 to Mar 20",
    accent: "#6A7FB4",
    glyph: '<path d="M22 14 C40 34 40 66 22 86 M78 14 C60 34 60 66 78 86 M26 50 L74 50"/>',
  }),
]

export function findSign(id: string): Sign | undefined {
  return SIGNS.find((s) => s.id === id)
}

/** "Fire · Cardinal · Mars", the line under each sign's name on cards */
export function signFacts(s: Sign): string {
  return `${s.element} · ${s.modality} · ${s.ruler}`
}

/** "Fire · Cardinal · Ruled by Mars", the line under the guide page title */
export function rulerLine(s: Sign): string {
  const ruler = s.ruler.startsWith("The ") ? `the ${s.ruler.slice(4)}` : s.ruler
  return `${s.element} · ${s.modality} · Ruled by ${ruler}`
}

/** The other two signs that share this sign's element, in zodiac order */
export function otherSignsOfElement(s: Sign): Sign[] {
  return SIGNS.filter((other) => other.element === s.element && other.id !== s.id)
}

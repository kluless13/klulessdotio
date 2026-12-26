import type { ReadingId } from "./readings"

/** Copy for each sign's guide page. Aries is Paper's copy word for word; the rest follow it and wait on Amy. */

export type GuideChapter = { title: string; body: string }

export type GuidePage = {
  /** Amy's one-line intro in the hero, above the buttons */
  intro: string
  /** "What's inside the guide": three sample chapters */
  chapters: readonly GuideChapter[]
  /** The reading shown under "Pairs well with" */
  pairsWith: ReadingId
  /** Hero panel picture and shade. Signs use their own glow from Paper's "Sign heroes" board unless set here. */
  heroImage?: string
  heroShade?: string
}

/** Paper shows the same three sample chapters for Aries; every sign gets them with its own name */
function sampleChapters(name: string): readonly GuideChapter[] {
  return [
    { title: `Who ${name} are`, body: "Strengths, blind spots and what drives them." },
    { title: "Love and friendship", body: `How ${name} love, and the signs they get along with.` },
    { title: "Work and money", body: `Where ${name} do their best work, and how they spend.` },
  ]
}

const page = (name: string, intro: string): GuidePage => ({
  intro,
  chapters: sampleChapters(name),
  // Paper's Aries page pairs the guide with the birth chart reading
  pairsWith: "birth-chart",
})

export const GUIDE_PAGES: Readonly<Record<string, GuidePage>> = {
  aries: {
    ...page(
      "Aries",
      "Amy's guide to the first sign of the zodiac: how Aries love, work, fight and rest, and what to do with all that fire.",
    ),
    // Paper's finished Aries page uses the wide Aries panel and a warm red shade
    heroImage: "/amy/panel-aries.webp",
    heroShade: "radial-gradient(ellipse 50% 55% at 50% 50%, #6e1e1266 0%, #6e1e1200 100%)",
  },
  // Waiting on Amy: intros below follow the Aries line until she writes her own
  taurus: page(
    "Taurus",
    "Amy's guide to the second sign of the zodiac: how Taurus love, work, fight and rest, and why they take their time.",
  ),
  gemini: page(
    "Gemini",
    "Amy's guide to the third sign of the zodiac: how Gemini love, work, fight and rest, and what to do with a mind that never sits still.",
  ),
  cancer: page(
    "Cancer",
    "Amy's guide to the fourth sign of the zodiac: how Cancer love, work, fight and rest, and how they look after the people close to them.",
  ),
  leo: page("Leo", "Amy's guide to the fifth sign of the zodiac: how Leo love, work, fight and rest, and what to do with all that warmth."),
  virgo: page(
    "Virgo",
    "Amy's guide to the sixth sign of the zodiac: how Virgo love, work, fight and rest, and why they notice everything.",
  ),
  libra: page("Libra", "Amy's guide to the seventh sign of the zodiac: how Libra love, work, fight and rest, and how they keep the peace."),
  scorpio: page(
    "Scorpio",
    "Amy's guide to the eighth sign of the zodiac: how Scorpio love, work, fight and rest, and what sits under the surface.",
  ),
  sagittarius: page(
    "Sagittarius",
    "Amy's guide to the ninth sign of the zodiac: how Sagittarius love, work, fight and rest, and where they want to go next.",
  ),
  capricorn: page(
    "Capricorn",
    "Amy's guide to the tenth sign of the zodiac: how Capricorn love, work, fight and rest, and what they are building.",
  ),
  aquarius: page(
    "Aquarius",
    "Amy's guide to the eleventh sign of the zodiac: how Aquarius love, work, fight and rest, and why they do things their own way.",
  ),
  pisces: page(
    "Pisces",
    "Amy's guide to the twelfth sign of the zodiac: how Pisces love, work, fight and rest, and what to do with all that feeling.",
  ),
}

export function getGuidePage(id: string): GuidePage | undefined {
  return Object.hasOwn(GUIDE_PAGES, id) ? GUIDE_PAGES[id] : undefined
}

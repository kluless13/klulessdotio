import { SITE_URL } from "@/lib/site"
import { cardSkyView, DEFAULT_SKY, skyQuery, type CardSky } from "./card/sky"
import { toQuery, type CurveQuery, type Seg } from "./query"

/** The cards that can be shared: the three segment signals, the front end signals, the curve move, the steepener watch and the blocks chart. */
export const SHARE_IDS = ["front", "belly", "long", "expect", "bills", "move", "steepener", "blocks"] as const
export type ShareId = (typeof SHARE_IDS)[number]

export const isShareId = (value: unknown): value is ShareId => SHARE_IDS.some((id) => id === value)

/** The share card's day or night palette, which follows whether its sky is light. */
export type SkyTone = "day" | "night"

/** The element id each shareable card carries, used as the link's #anchor. */
export const SHARE_ANCHORS: Readonly<Record<ShareId, string>> = {
  front: "front-signal",
  belly: "belly-signal",
  long: "long-signal",
  expect: "expect",
  bills: "bills",
  move: "move",
  steepener: "steepener",
  blocks: "blocks",
}

// Only the selected segment's section is mounted, so a link to a card inside one must open that segment.
const SEG_OF: Readonly<Partial<Record<ShareId, Seg>>> = {
  front: "front",
  expect: "front",
  bills: "front",
  belly: "belly",
  long: "long",
  steepener: "long",
}

const DEFAULT_VIEW = { preset: "classic", cuts: [], seg: "front", fe: "ytd" } as const

/**
 * The page link that reopens a card: the same dates and view, the card's segment, and its anchor.
 * Always names the as-of day, so the link opens the same dates rather than rolling forward to the latest.
 */
export function shareLink(id: ShareId, state: CurveQuery): string {
  const qs = toQuery({ ...state, seg: SEG_OF[id] ?? state.seg })
  return `${SITE_URL}/curve?asof=${state.asof}${qs ? `&${qs}` : ""}#${SHARE_ANCHORS[id]}`
}

/** The view a card's PNG reads: blocks keeps its preset and block, and its cuts only under Custom; the rest only the dates. */
function imageView(id: ShareId, state: CurveQuery): CurveQuery {
  const dates = { asof: state.asof, vs: state.vs, seg: DEFAULT_VIEW.seg, fe: DEFAULT_VIEW.fe }
  if (id !== "blocks") return { ...dates, preset: DEFAULT_VIEW.preset, cuts: [] }
  const cuts = state.preset === "custom" ? state.cuts : []
  return { ...dates, preset: state.preset, cuts, ...(state.blk ? { blk: state.blk } : {}) }
}

/**
 * The card's PNG on this site, and its one canonical url: parsing it back gives the same url.
 * Always names the as-of day, so a cached image never outlives its date. The sky's hour and weather come last, each left out at noon and clear.
 */
export function cardImagePath(id: ShareId, state: CurveQuery, sky: CardSky = DEFAULT_SKY): string {
  const qs = toQuery(imageView(id, state))
  return `/api/curve/card?id=${id}&asof=${state.asof}${qs ? `&${qs}` : ""}${skyQuery(sky)}`
}

/** The PNG's download name, with -night when its sky is not light, so a day and a night copy of one card can sit side by side. */
export const shareFileName = (id: ShareId, asof: string, sky: CardSky = DEFAULT_SKY): string =>
  `curve-${id}-${asof}${cardSkyView(sky, asof).light ? "" : "-night"}.png`

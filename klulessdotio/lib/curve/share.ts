import { SITE_URL } from "@/lib/site"
import { toQuery, type CurveQuery, type Seg } from "./query"

/** The cards that can be shared: the three segment signals, the front end signals, the curve move, the steepener watch and the blocks chart. */
export const SHARE_IDS = ["front", "belly", "long", "expect", "bills", "move", "steepener", "blocks"] as const
export type ShareId = (typeof SHARE_IDS)[number]

export const isShareId = (value: unknown): value is ShareId => SHARE_IDS.some((id) => id === value)

/** The site's day or night look, which a share PNG follows. Day is the default and is never written in a url. */
export const SKY_TONES = ["day", "night"] as const
export type SkyTone = (typeof SKY_TONES)[number]

export const isSkyTone = (value: unknown): value is SkyTone => SKY_TONES.some((tone) => tone === value)

/** A card url's tone: exactly "day" or "night"; anything else, or nothing, is day. */
export const parseSkyTone = (value: unknown): SkyTone => (isSkyTone(value) ? value : "day")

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
 * Always names the as-of day, so a cached image never outlives its date. tone=night comes last, and day is left out.
 */
export function cardImagePath(id: ShareId, state: CurveQuery, tone: SkyTone = "day"): string {
  const qs = toQuery(imageView(id, state))
  return `/api/curve/card?id=${id}&asof=${state.asof}${qs ? `&${qs}` : ""}${tone === "night" ? "&tone=night" : ""}`
}

export const shareFileName = (id: ShareId, asof: string, tone: SkyTone = "day"): string =>
  `curve-${id}-${asof}${tone === "night" ? "-night" : ""}.png`

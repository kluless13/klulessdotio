import { SITE_URL } from "@/lib/site"
import { toQuery, type CurveQuery, type Seg } from "./query"

/** The cards that can be shared: the three segment signals, the front end signals, the curve move, the steepener watch and the blocks chart. */
export const SHARE_IDS = ["front", "belly", "long", "expect", "bills", "move", "steepener", "blocks"] as const
export type ShareId = (typeof SHARE_IDS)[number]

export const isShareId = (value: unknown): value is ShareId => SHARE_IDS.some((id) => id === value)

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

/** The page link that reopens a card: the same dates and view, the card's segment, and its anchor. */
export function shareLink(id: ShareId, state: CurveQuery, latest: string): string {
  const qs = toQuery({ ...state, seg: SEG_OF[id] ?? state.seg }, latest)
  return `${SITE_URL}/curve${qs ? `?${qs}` : ""}#${SHARE_ANCHORS[id]}`
}

/**
 * The card's PNG on this site. Always names the as-of day, so a cached image never outlives its date.
 * Only the blocks card reads the preset, cuts and selected block; the rest share one image per date pair.
 */
export function cardImagePath(id: ShareId, state: CurveQuery): string {
  const view: CurveQuery =
    id === "blocks"
      ? { ...state, seg: DEFAULT_VIEW.seg, fe: DEFAULT_VIEW.fe }
      : { asof: state.asof, vs: state.vs, preset: DEFAULT_VIEW.preset, cuts: [], seg: DEFAULT_VIEW.seg, fe: DEFAULT_VIEW.fe }
  const qs = toQuery(view)
  return `/api/curve/card?id=${id}&asof=${state.asof}${qs ? `&${qs}` : ""}`
}

export const shareFileName = (id: ShareId, asof: string): string => `curve-${id}-${asof}.png`

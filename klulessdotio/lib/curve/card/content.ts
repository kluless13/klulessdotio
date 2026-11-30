import type { ShareId } from "../share"
import { blocksCard, expectCard, moveCard, steepenerCard } from "./cards"
import { billsCard, segmentCard } from "./signals"
import type { CardContent, CardInput } from "./types"

const BUILDERS: Readonly<Record<ShareId, (loaded: CardInput) => CardContent | null>> = {
  front: (l) => segmentCard("front", l),
  belly: (l) => segmentCard("belly", l),
  long: (l) => segmentCard("long", l),
  bills: billsCard,
  expect: expectCard,
  move: moveCard,
  steepener: steepenerCard,
  blocks: blocksCard,
}

/** The share PNG's content for a card, or null when its headline value is missing. */
export const cardContent = (id: ShareId, loaded: CardInput): CardContent | null => BUILDERS[id](loaded)

/** Whether a card has a PNG to share. Never throws, so a bad value hides one menu rather than breaking the page. */
export function canShare(id: ShareId, input: CardInput): boolean {
  try {
    return cardContent(id, input) !== null
  } catch {
    return false
  }
}

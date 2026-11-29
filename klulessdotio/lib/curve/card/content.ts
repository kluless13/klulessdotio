import type { Loaded } from "../load"
import type { ShareId } from "../share"
import { blocksCard, expectCard, moveCard, steepenerCard } from "./cards"
import { billsCard, segmentCard } from "./signals"
import type { CardContent } from "./types"

const BUILDERS: Readonly<Record<ShareId, (loaded: Loaded) => CardContent | null>> = {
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
export const cardContent = (id: ShareId, loaded: Loaded): CardContent | null => BUILDERS[id](loaded)

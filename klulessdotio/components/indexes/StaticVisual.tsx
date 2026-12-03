import type { IndexDef } from "@/lib/indexes/catalogue"
import { CHAMPAGNE, GAMES, STORMS, TOWERS } from "@/lib/indexes/content"
import type { Recession } from "@/lib/indexes/recessions"
import { ChampagneBars } from "./ChampagneBars"
import { StormList } from "./StormList"
import { SuperBowlStrip } from "./SuperBowlStrip"
import { Timeline } from "./Timeline"
import { TowersChart } from "./TowersChart"

export const NO_SERIES_LABEL = "No data series exists, so here's the record."

/** The visual for an index with no live series, picked by slug. Null when it has a chart of its own. */
export function StaticVisual({ def, recessions }: { def: IndexDef; recessions: readonly Recession[] }) {
  if (def.panels.length > 0) return null
  if (def.slug === "skyscrapers") return <TowersChart towers={TOWERS} recessions={recessions} />
  if (def.slug === "champagne") return <ChampagneBars points={CHAMPAGNE} />
  if (def.slug === "waffle-house") return <StormList storms={STORMS} />
  if (def.slug === "super-bowl") return <SuperBowlStrip games={GAMES} />
  if (def.timeline) return <Timeline events={def.timeline} label={NO_SERIES_LABEL} />
  return null
}

import {
  boxes,
  champagne,
  copper,
  freight,
  haircuts,
  hemline,
  lipstick,
  rv,
  sahm,
  skyscrapers,
  stripper,
  superBowl,
  trucks,
  underwear,
  waffleHouse,
  type IndexDef,
} from "./content"

export type { IndexDef, Panel, PanelSource, Source, Tier, TimelineEvent } from "./content"

/** The yardstick, then the side list in its approved order. */
export const INDEXES: readonly IndexDef[] = [
  sahm,
  rv,
  trucks,
  lipstick,
  copper,
  boxes,
  freight,
  haircuts,
  stripper,
  underwear,
  champagne,
  skyscrapers,
  waffleHouse,
  hemline,
  superBowl,
]

const BY_SLUG = new Map(INDEXES.map((def) => [def.slug, def]))

export const indexBySlug = (slug: string): IndexDef | null => BY_SLUG.get(slug) ?? null

import type { Loaded } from "../load"
import type { Segment } from "../math"

export type Tone = Segment

export type Bar = { label: string; value: number; tone: Tone }
export type ChainBlock = { name: string; from: number; to: number; rate: number; tone: Tone }

/** The small chart under the headline: a history line, change bars, or the chain of blocks. */
export type Visual =
  | { kind: "spark"; values: number[] }
  | { kind: "bars"; bars: Bar[] }
  | { kind: "chain"; blocks: ChainBlock[]; selected: string; spot: { years: number; rate: number }[] }

/** Everything a share PNG shows, as plain data. A missing line is null and is not drawn. */
export type CardContent = {
  tone: Tone
  title: string
  chip: string | null
  /** The headline value, drawn in mono. */
  value: string
  caption: string | null
  read: string | null
  /** The as-of day, top right. */
  date: string
  /** "1tx.dev/curve · {as-of date} · Source: FRED" */
  footer: string
  /** What the chart shows and where it comes from, bottom right. */
  note: string | null
  visual: Visual
}

/** What a card is built from: the page's snapshot, copy and query. The page and the route pass the same three. */
export type CardInput = Pick<Loaded, "snapshot" | "copy" | "query">

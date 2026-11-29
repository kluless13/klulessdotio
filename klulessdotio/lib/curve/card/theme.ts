import { DAY_SEGMENT, NIGHT_SEGMENT, type SegmentColours } from "../colors"
import type { SkyTone } from "../share"

/** Every colour a share PNG draws over the sky, for a light or a dark one. The layout is the same in both; only these change. */
export type CardTheme = {
  /** Painted under the sky gradient, and shown if it fails to draw. */
  backdrop: string
  card: string
  /** The page's card tint, where it has one, laid over the card colour as a flat gradient. Satori's gradient parser wants rgba here. */
  cardTint: string | null
  border: string
  shadow: string
  ink: string
  soft: string
  faint: string
  /** The note under the chart. */
  muted: string
  /** Chart labels. */
  label: string
  /** The bars' zero line. */
  grid: string
  /** The rule above the footer. */
  rule: string
  /** The ring around the spark's end dot, so it lifts off the line. */
  halo: string
  seg: SegmentColours
}

// The day card is more opaque than the page's (#ffffff8c): Satori has no backdrop blur, so the sky has to be held back by the fill.
// Text takes the page's day soft (0.74) and faint (0.66) alphas, so the note and chart labels hold AA over every light sky.
const DAY: CardTheme = {
  backdrop: "#8FB6E3",
  card: "#FFFFFFD9",
  cardTint: null,
  border: "#FFFFFF",
  shadow: "0 12px 30px #141E3C14",
  ink: "#101A2E",
  soft: "#101A2EBD",
  faint: "#101A2EA9",
  muted: "#101A2EA9",
  label: "#101A2EA9",
  grid: "#101A2E33",
  rule: "#101A2E14",
  halo: "#FFFFFF",
  seg: DAY_SEGMENT,
}

// The page's night tokens from app/curve/curve.css, as hex with alpha. The card is the page's white 6% tint laid on the night
// surface (#10162a) at the day card's 85%: with no backdrop blur, the surface holds back the sky and the moon's glow behind the text.
// Text never drops below the page's 0.66 white. A test checks AA for both cards over every hour and weather of the sky model.
const NIGHT: CardTheme = {
  backdrop: "#10162A",
  card: "#10162AD9",
  cardTint: "rgba(255, 255, 255, 0.06)",
  border: "#FFFFFF1A",
  shadow: "0 12px 30px #00000040",
  ink: "#FFFFFF",
  soft: "#FFFFFFBD",
  faint: "#FFFFFFA9",
  muted: "#FFFFFFA9",
  label: "#FFFFFFA9",
  grid: "#FFFFFF1A",
  rule: "#FFFFFF1A",
  halo: "#10162A",
  seg: NIGHT_SEGMENT,
}

/** The share card's palette for the site's day or night tone. */
export const cardTheme = (tone: SkyTone): CardTheme => (tone === "night" ? NIGHT : DAY)

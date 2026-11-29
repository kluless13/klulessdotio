import { DAY_SEGMENT, NIGHT_SEGMENT, type SegmentColours } from "../colors"
import type { SkyTone } from "../share"

/** Every colour a share PNG draws, for one sky tone. The layout is the same in both; only these change. */
export type CardTheme = {
  /** Which sky image sits behind the card. */
  sky: SkyTone
  /** Painted under the sky image, and shown if it fails to draw. */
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
const DAY: CardTheme = {
  sky: "day",
  backdrop: "#8FB6E3",
  card: "#FFFFFFD9",
  cardTint: null,
  border: "#FFFFFF",
  shadow: "0 12px 30px #141E3C14",
  ink: "#101A2E",
  soft: "#101A2EB3",
  faint: "#101A2E99",
  muted: "#101A2E8C",
  label: "#101A2EA6",
  grid: "#101A2E33",
  rule: "#101A2E14",
  halo: "#FFFFFF",
  seg: DAY_SEGMENT,
}

// The page's night tokens from app/curve/curve.css, as hex with alpha. The card is the page's white 6% tint laid on the night
// surface (#10162a) at the day card's 85%: with no backdrop blur, the surface holds back the trees and stars behind the text.
// Text never drops below the page's 0.66 white: over the brightest star in the sky that is still 5.3:1, and the segment lines 3.7:1.
const NIGHT: CardTheme = {
  sky: "night",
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

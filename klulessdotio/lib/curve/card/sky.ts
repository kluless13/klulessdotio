import { glowPosition, rgbCss, skyStops, skyView, SKY_MID_STOP, WEATHER_KEYS, weathered, type SkyView, type Weather } from "@/lib/sky/model"
import { roundAway, roundTo } from "../num"

/** The sky a share PNG is drawn under: the hour in Coimbatore and the weather, as the page's sky shows them. */
export type CardSky = { hour: number; weather: Weather }

/** Noon and clear, the sky before the real one is known. Neither is written in a card url. */
export const DEFAULT_SKY: CardSky = { hour: 12, weather: "clear" }

const HOURS_IN_DAY = 24
// A plain decimal: no sign, exponent or bare dot, so "1e1" and " 6" are junk rather than numbers.
const DECIMAL = /^\d+(\.\d+)?$/

/** An hour on the half hour, from 0 to 23.5, so the PNG cache holds at most 48 skies a day. 24 is midnight again. */
export const snapHour = (hour: number): number => (roundAway(hour * 2) / 2) % HOURS_IN_DAY

/** The url's hour and weather, validated. A missing, out of range or misspelt value takes its default. */
export function parseCardSky(hour: string | null, weather: string | null): CardSky {
  const h = hour !== null && DECIMAL.test(hour) ? Number(hour) : Number.NaN
  return {
    hour: h >= 0 && h <= HOURS_IN_DAY ? snapHour(h) : DEFAULT_SKY.hour,
    weather: WEATHER_KEYS.find((key) => key === weather) ?? DEFAULT_SKY.weather,
  }
}

/** The tail a card url carries for its sky, empty at noon and clear. Hour first, then weather, each only when not the default. */
export function skyQuery(sky: CardSky): string {
  const hour = snapHour(sky.hour)
  return `${hour === DEFAULT_SKY.hour ? "" : `&hour=${hour}`}${sky.weather === DEFAULT_SKY.weather ? "" : `&weather=${sky.weather}`}`
}

/** The sky model's view for a card: the as-of day at noon UTC, so one url always draws the same image. */
export const cardSkyView = (sky: CardSky, asof: string): SkyView =>
  skyView({ hour: snapHour(sky.hour), weather: sky.weather, date: new Date(`${asof}T12:00:00Z`) })

// The glow's strength at its centre: a warm sun, a cool and faint moon. Cloud cover softens both.
const SUN_GLOW = 0.6
const MOON_GLOW = 0.22
const GLOW_REACH = "48%"
const COVER_DAMP = 0.72

const rgba = (colour: readonly number[], alpha: number) => rgbCss(colour).replace(/^rgb\((.*)\)$/, `rgba($1, ${roundTo(alpha, 3)})`)
const pct = (v: number) => `${roundAway(v * 100)}%`

/** A soft radial glow where the sun or moon sits. The model's y runs up from the bottom; CSS runs down from the top. */
function glow(view: SkyView): string {
  const [x, y] = glowPosition(view)
  const strength = (view.night > 0.5 ? MOON_GLOW : SUN_GLOW) * (1 - view.base.cover * COVER_DAMP)
  const colour = view.colours[5]
  return `radial-gradient(circle at ${pct(x)} ${pct(1 - y)}, ${rgba(colour, strength)} 0%, ${rgba(colour, 0)} ${GLOW_REACH})`
}

/**
 * The card's background, from the same model as the page's sky: the flat gradient's colours, greyed and darkened by the weather
 * by day (the gradient already dims for it by night), with the sun or moon's glow over the top. CSS background layers, top first.
 */
export function cardBackground(view: SkyView): string {
  const stops = skyStops(view).map((stop) => (view.light ? weathered(stop, view.base) : stop))
  const [top, mid, hor] = stops.map(rgbCss)
  return `${glow(view)}, linear-gradient(180deg, ${top}, ${mid} ${SKY_MID_STOP}, ${hor})`
}

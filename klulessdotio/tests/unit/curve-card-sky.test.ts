// @vitest-environment node
import { describe, expect, it } from "vitest"
import { cardScene, cardSkyLayers, cardSkyView, DEFAULT_SKY, parseCardSky, SCENES, skyQuery, snapHour, type CardSky } from "@/lib/curve/card/sky"
import { cardTheme } from "@/lib/curve/card/theme"
import { contrast, palette, sceneFor, skyStops, weathered, WEATHER_KEYS, type Rgb } from "@/lib/sky/model"

const ASOF = "2026-11-25"
const view = (hour: number, weather: CardSky["weather"] = "clear") => cardSkyView({ hour, weather }, ASOF)

// Colour helpers for the contrast sweep: 0 to 1 channels, "#RRGGBB" or "#RRGGBBAA", plain alpha compositing.
const channels = (hex: string): Rgb => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
const alphaOf = (hex: string) => (hex.length === 9 ? parseInt(hex.slice(7, 9), 16) / 255 : 1)
const over = (top: Rgb, alpha: number, under: Rgb): Rgb => top.map((v, i) => v * alpha + under[i] * (1 - alpha))
const paint = (hex: string, under: Rgb) => over(channels(hex), alphaOf(hex), under)
const rgbStops = (background: string): Rgb[] =>
  [...background.matchAll(/rgba?\((\d+), ?(\d+), ?(\d+)(?:, ?([\d.]+))?\)/g)].map((m) => [m[1], m[2], m[3]].map((v) => Number(v) / 255))

describe("card sky params", () => {
  it("snaps the hour to the half hour, and 24 to midnight", () => {
    expect([6.25, 6.2, 6.74, 6.75, 0, 23.74, 23.75, 24].map(snapHour)).toEqual([6.5, 6, 6.5, 7, 0, 23.5, 0, 0])
  })

  it("parses a plain hour from 0 to 24 and a known weather, and defaults the rest", () => {
    expect(parseCardSky("6.25", "storm")).toEqual({ hour: 6.5, weather: "storm" })
    for (const [hour, weather] of [["25", "snow"], ["-1", "Clear"], ["1e1", ""], [null, null], ["", "rain "]]) {
      expect(parseCardSky(hour, weather), `${hour} ${weather}`).toEqual(DEFAULT_SKY)
    }
  })

  it("writes the hour and weather only when they are not noon and clear", () => {
    expect(skyQuery(DEFAULT_SKY)).toBe("")
    expect(skyQuery({ hour: 22, weather: "clear" })).toBe("&hour=22")
    expect(skyQuery({ hour: 12, weather: "storm" })).toBe("&weather=storm")
    expect(skyQuery({ hour: 6.25, weather: "fog" })).toBe("&hour=6.5&weather=fog")
  })
})

describe("card sky view", () => {
  it("is light at dawn and noon, dark at dusk and night, and dark in a noon storm", () => {
    expect([view(6.5), view(12), view(18.5), view(22), view(12, "storm")].map((v) => v.light)).toEqual([true, true, false, false, false])
  })

  it("takes the sky model's palette for the as-of day at noon UTC", () => {
    for (const hour of [6.5, 12, 18.5, 22]) expect(view(hour).colours).toEqual(palette(view(hour).sun.elevation))
    expect(view(12).sun.elevation).toBeGreaterThan(50)
    expect(view(6.5).sun.elevation).toBeGreaterThan(-1.5)
    expect(view(6.5).sun.elevation).toBeLessThan(10)
    expect(view(22).night).toBe(1)
  })

  it("draws the day or night card from light", () => {
    expect(cardTheme(view(12).light ? "day" : "night").ink).toBe("#101A2E")
    expect(cardTheme(view(22).light ? "day" : "night").ink).toBe("#FFFFFF")
  })
})

describe("card scene", () => {
  it("covers every photo sceneFor can pick, by day and after sunset, with nothing extra", () => {
    const picked = new Set(WEATHER_KEYS.flatMap((weather) => [false, true].map((after) => sceneFor(weather, after))))
    expect([...picked].sort()).toEqual(SCENES.map((name) => `/weather/${name}.jpg`).sort())
  })

  it("picks the weather's day scene by day and the clear or stormy night after sunset", () => {
    expect(cardScene({ hour: 12, weather: "clear" }, view(12))).toBe("early-morning-1-0")
    expect(cardScene({ hour: 12, weather: "fog" }, view(12, "fog"))).toBe("misty-morning-1-1")
    expect(cardScene({ hour: 12, weather: "storm" }, view(12, "storm"))).toBe("stormy-evening-3")
    expect(cardScene({ hour: 22, weather: "clear" }, view(22))).toBe("clear-night-7")
    expect(cardScene({ hour: 22, weather: "partly" }, view(22, "partly"))).toBe("clear-night-7")
    expect(cardScene({ hour: 22, weather: "rain" }, view(22, "rain"))).toBe("stormy-night-6")
    for (const weather of WEATHER_KEYS) {
      for (const hour of [6.5, 12, 18.5, 22]) {
        const v = view(hour, weather)
        expect(`/weather/${cardScene({ hour, weather }, v)}.jpg`, `${weather} ${hour}`).toBe(sceneFor(weather, v.afterSunset))
      }
    }
  })
})

describe("card sky layers", () => {
  const alphas = (gradient: string) => [...gradient.matchAll(/rgba\(\d+, ?\d+, ?\d+, ?([\d.]+)\) (\d+)%/g)].map((m) => [Number(m[1]), Number(m[2])])

  it("fades the sky gradient from opaque at the top to clear by 60% down", () => {
    for (const v of [view(6.5), view(12), view(22), view(12, "storm")]) {
      const { fade } = cardSkyLayers(v)
      expect(fade).toMatch(/^linear-gradient\(180deg, /)
      expect(alphas(fade)).toEqual([[1, 0], [0.6, 30], [0, 60]])
    }
  })

  it("uses the page fallback's stops, greyed for the weather by day", () => {
    const stops = (fade: string) => rgbStops(fade).map((c) => c.map((v) => Math.round(v * 255)))
    const night = view(22)
    expect(stops(cardSkyLayers(night).fade)).toEqual(skyStops(night).map((c) => c.map((v) => Math.round(v * 255))))
    const fog = view(12, "fog")
    expect(stops(cardSkyLayers(fog).fade)).toEqual(skyStops(fog).map((c) => weathered(c, fog.base).map((v) => Math.round(v * 255))))
  })

  it("keeps a glow, stronger for the sun than the moon", () => {
    const strength = (glow: string) => Number(glow.match(/^radial-gradient\(circle at -?\d+% -?\d+%, rgba\(\d+, ?\d+, ?\d+, ?([\d.]+)\)/)?.[1])
    expect(strength(cardSkyLayers(view(12)).glow)).toBeGreaterThan(strength(cardSkyLayers(view(22)).glow))
    expect(strength(cardSkyLayers(view(22)).glow)).toBeGreaterThan(0)
  })

  it("holds AA for every card text and 3:1 for the segment colours over any backdrop, black to white", () => {
    // The photo, gradient and glow behind a card can be any colour, so the card's own fill sets the floor: check both extremes.
    for (const tone of ["day", "night"] as const) {
      const theme = cardTheme(tone)
      for (const backdrop of [[0, 0, 0], [1, 1, 1]]) {
        const base = paint(theme.card, backdrop)
        const card = theme.cardTint ? over([1, 1, 1], 0.06, base) : base
        for (const text of [theme.ink, theme.soft, theme.faint, theme.muted, theme.label]) {
          expect(contrast(paint(text, card), card), `${tone} ${backdrop} ${text}`).toBeGreaterThanOrEqual(4.5)
        }
        for (const seg of Object.values(theme.seg)) expect(contrast(channels(seg), card), `${tone} ${backdrop} ${seg}`).toBeGreaterThanOrEqual(3)
      }
    }
  })
})

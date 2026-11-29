// @vitest-environment node
import { describe, expect, it } from "vitest"
import { cardBackground, cardSkyView, DEFAULT_SKY, parseCardSky, skyQuery, snapHour, type CardSky } from "@/lib/curve/card/sky"
import { cardTheme } from "@/lib/curve/card/theme"
import { contrast, palette, skyStops, WEATHER_KEYS, type Rgb } from "@/lib/sky/model"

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

describe("card background", () => {
  it("is a glow over the model's flat gradient, with the same stops as the page's fallback on a clear night", () => {
    const night = view(22)
    const background = cardBackground(night)
    expect(background).toMatch(/^radial-gradient\(circle at -?\d+% -?\d+%, rgba\([^)]+\) 0%, rgba\([^)]+, 0\) 48%\), linear-gradient\(180deg, rgb/)
    expect(rgbStops(background.slice(background.indexOf("linear-gradient")))).toEqual(
      skyStops(night).map((stop) => stop.map((v) => Math.round(v * 255) / 255)),
    )
  })

  it("greys and darkens an overcast day, and dims a noon storm far below a clear noon", () => {
    const linear = (background: string) => rgbStops(background.slice(background.indexOf("linear-gradient")))
    const lum = (stops: Rgb[]) => stops.reduce((sum, [r, g, b]) => sum + r * 0.3 + g * 0.59 + b * 0.11, 0)
    const clear = linear(cardBackground(view(12)))
    expect(lum(linear(cardBackground(view(12, "overcast"))))).toBeLessThan(lum(clear))
    expect(lum(linear(cardBackground(view(12, "storm"))))).toBeLessThan(lum(clear) / 2)
  })

  it("makes the sun's glow stronger than the moon's", () => {
    const strength = (background: string) => Number(background.match(/^radial-gradient\([^,]+, rgba\(\d+, ?\d+, ?\d+, ?([\d.]+)\)/)?.[1])
    expect(strength(cardBackground(view(12)))).toBeGreaterThan(strength(cardBackground(view(22))))
  })

  it("holds AA for every card text and 3:1 for the segment colours, over every hour and weather", () => {
    for (const weather of WEATHER_KEYS) {
      for (let hour = 0; hour < 24; hour += 0.5) {
        const v = view(hour, weather)
        const theme = cardTheme(v.light ? "day" : "night")
        const [glow, ...stops] = rgbStops(cardBackground(v))
        const glowAlpha = Number(cardBackground(v).match(/rgba\(\d+, ?\d+, ?\d+, ?([\d.]+)\)/)?.[1])
        for (const stop of [...stops, ...stops.map((s) => over(glow, glowAlpha, s))]) {
          const base = paint(theme.card, stop)
          const card = theme.cardTint ? over([1, 1, 1], 0.06, base) : base
          const label = `${weather} ${hour}`
          for (const text of [theme.ink, theme.soft, theme.faint, theme.muted, theme.label]) {
            expect(contrast(paint(text, card), card), `${label} ${text}`).toBeGreaterThanOrEqual(4.5)
          }
          for (const seg of Object.values(theme.seg)) expect(contrast(channels(seg), card), `${label} ${seg}`).toBeGreaterThanOrEqual(3)
        }
      }
    }
  })
})

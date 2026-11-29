// @vitest-environment node
import { readFileSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import { cardTheme } from "@/lib/curve/card/theme"
import { DAY_SEGMENT, NIGHT_SEGMENT } from "@/lib/curve/colors"

const css = readFileSync(path.join(process.cwd(), "app/curve/curve.css"), "utf8")
const nightBlock = css.slice(css.indexOf(".curve {"), css.indexOf("}", css.indexOf(".curve {")))
const token = (name: string) => nightBlock.match(new RegExp(`--curve-${name}:\\s*([^;]+);`))?.[1].trim()

/** A white rgba token's alpha, e.g. "rgba(255, 255, 255, 0.74)" gives 0.74. */
const whiteAlpha = (value: string | undefined) => Number(value?.match(/^rgba\(255, 255, 255, ([\d.]+)\)$/)?.[1] ?? Number.NaN)
/** An 8 digit hex colour's alpha as a fraction, e.g. "#FFFFFFBD" gives 189 / 255. */
const hexAlpha = (hex: string) => parseInt(hex.slice(7, 9), 16) / 255

describe("cardTheme", () => {
  it("returns the night tokens for night: white ink, the page's soft and faint alphas, the night segments", () => {
    const night = cardTheme("night")
    expect(night).toMatchObject({ sky: "night", ink: "#FFFFFF", seg: NIGHT_SEGMENT, cardTint: token("card") })
    expect(night.backdrop.toLowerCase()).toBe(token("surface"))
    expect(night.card.slice(0, 7).toLowerCase()).toBe(token("surface"))
    const pairs = [
      [night.soft, "soft"],
      [night.faint, "faint"],
      [night.muted, "faint"],
      [night.label, "axis"],
      [night.border, "card-border"],
      [night.rule, "line"],
      [night.grid, "grid"],
    ] as const
    for (const [hex, name] of pairs) {
      expect(hex.slice(0, 7), name).toBe("#FFFFFF")
      expect(Math.abs(hexAlpha(hex) - whiteAlpha(token(name))), name).toBeLessThan(1 / 255)
    }
  })

  it("keeps the day card as it was, on the day sky with the day segments", () => {
    expect(cardTheme("day")).toMatchObject({ sky: "day", ink: "#101A2E", card: "#FFFFFFD9", border: "#FFFFFF", seg: DAY_SEGMENT, cardTint: null })
  })

  it("never lets night text drop below the page's 0.66 white", () => {
    const night = cardTheme("night")
    for (const hex of [night.soft, night.faint, night.muted, night.label]) expect(hexAlpha(hex)).toBeGreaterThanOrEqual(0.66)
  })
})

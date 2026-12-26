import { describe, expect, it } from "vitest"
import { SIGNS, findSign, otherSignsOfElement, rulerLine, signFacts } from "@/components/amy/data/signs"

describe("Amy's sign data", () => {
  it("has all twelve signs in zodiac order, each with a glyph, glow and accent", () => {
    expect(SIGNS.map((s) => s.id)).toEqual([
      "aries",
      "taurus",
      "gemini",
      "cancer",
      "leo",
      "virgo",
      "libra",
      "scorpio",
      "sagittarius",
      "capricorn",
      "aquarius",
      "pisces",
    ])
    SIGNS.forEach((s) => {
      expect(s.glyph.length).toBeGreaterThan(0)
      expect(s.glow).toBe(`/amy/glow-${s.id}.webp`)
      expect(s.accent).toMatch(/^#[0-9A-F]{6}$/)
      expect(s.href).toBe(`/amy/guides/${s.id}`)
      expect(s.price).toBe(25)
    })
  })

  it("has three signs per element", () => {
    const counts = SIGNS.reduce<Record<string, number>>((acc, s) => ({ ...acc, [s.element]: (acc[s.element] ?? 0) + 1 }), {})
    expect(counts).toEqual({ Fire: 3, Earth: 3, Air: 3, Water: 3 })
  })

  it("finds a sign by id, and nothing for an unknown id", () => {
    expect(findSign("leo")?.name).toBe("Leo")
    expect(findSign("ophiuchus")).toBeUndefined()
  })

  it("lists the other two signs of the same element, in zodiac order", () => {
    const aries = findSign("aries")!
    expect(otherSignsOfElement(aries).map((s) => s.id)).toEqual(["leo", "sagittarius"])
    const pisces = findSign("pisces")!
    expect(otherSignsOfElement(pisces).map((s) => s.id)).toEqual(["cancer", "scorpio"])
  })

  it("writes the facts lines the cards and hero use", () => {
    const aries = findSign("aries")!
    expect(signFacts(aries)).toBe("Fire · Cardinal · Mars")
    expect(rulerLine(aries)).toBe("Fire · Cardinal · Ruled by Mars")
    expect(rulerLine(findSign("leo")!)).toBe("Fire · Fixed · Ruled by the Sun")
  })
})

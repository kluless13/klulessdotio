import { describe, expect, it } from "vitest"
import { SIGNS } from "@/components/amy/data/signs"
import { findReading } from "@/components/amy/data/readings"
import { GUIDE_PAGES, getGuidePage } from "@/components/amy/data/guide-pages"

describe("Amy's guide page copy", () => {
  it("has a page for every sign", () => {
    expect(Object.keys(GUIDE_PAGES).sort()).toEqual(SIGNS.map((s) => s.id).sort())
  })

  it("gives each page an intro, three chapters and a reading that pairs with it", () => {
    SIGNS.forEach((s) => {
      const page = getGuidePage(s.id)
      expect(page).toBeDefined()
      expect(page!.intro.length).toBeGreaterThan(20)
      expect(page!.chapters).toHaveLength(3)
      page!.chapters.forEach((c) => {
        expect(c.title.length).toBeGreaterThan(0)
        expect(c.body.length).toBeGreaterThan(0)
      })
      expect(findReading(page!.pairsWith)).toBeDefined()
    })
  })

  it("keeps Paper's Aries copy word for word", () => {
    const aries = getGuidePage("aries")!
    expect(aries.intro).toBe(
      "Amy's guide to the first sign of the zodiac: how Aries love, work, fight and rest, and what to do with all that fire.",
    )
    expect(aries.chapters.map((c) => c.title)).toEqual(["Who Aries are", "Love and friendship", "Work and money"])
  })

  it("uses no em dashes in visible copy", () => {
    const text = JSON.stringify(GUIDE_PAGES)
    expect(text).not.toMatch(/\u2014/)
  })

  it("returns nothing for an unknown sign", () => {
    expect(getGuidePage("ophiuchus")).toBeUndefined()
  })
})

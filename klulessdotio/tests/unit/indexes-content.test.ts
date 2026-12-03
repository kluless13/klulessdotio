import { describe, expect, it } from "vitest"
import { INDEXES, indexBySlug } from "@/lib/indexes/catalogue"
import { CHAMPAGNE, GAMES, STORMS, TOWERS, superBowlTally } from "@/lib/indexes/content"

const everything = [INDEXES, CHAMPAGNE, TOWERS, STORMS, GAMES]

/** Every object in the tree that looks like a Source. */
function sources(value: unknown): { label: string; url: string }[] {
  if (Array.isArray(value)) return value.flatMap(sources)
  if (value && typeof value === "object") {
    const own = "url" in value && "label" in value ? [value as { label: string; url: string }] : []
    return [...own, ...Object.values(value).flatMap(sources)]
  }
  return []
}

describe("catalogue", () => {
  it("has the yardstick and 14 indexes in tier order", () => {
    expect(INDEXES.map((i) => i.tier)).toEqual(["yardstick", ...Array(7).fill("lead"), ...Array(5).fill("data"), "story", "story"])
  })

  it("lists the slugs in the approved side-list order", () => {
    expect(INDEXES.map((i) => i.slug)).toEqual([
      "sahm",
      "rv-shipments",
      "heavy-trucks",
      "lipstick",
      "copper",
      "cardboard-boxes",
      "truck-freight",
      "haircuts",
      "stripper",
      "mens-underwear",
      "champagne",
      "skyscrapers",
      "waffle-house",
      "hemline",
      "super-bowl",
    ])
  })

  it("never mentions the Big Mac or hot waitress index", () => {
    expect(JSON.stringify(INDEXES).toLowerCase()).not.toMatch(/big mac|waitress/)
  })

  it("has no em or en dashes anywhere in content", () => {
    expect(JSON.stringify(everything)).not.toMatch(/[–—]/)
  })

  it("every source is an https url with a label", () => {
    const all = sources(everything)
    expect(all.length).toBeGreaterThan(100)
    for (const s of all) {
      expect(s.label.trim()).not.toBe("")
      expect(new URL(s.url).protocol).toBe("https:")
    }
  })

  it("every live index has at least one panel and lead indexes say how they're scored", () => {
    for (const def of INDEXES.filter((i) => i.tier === "yardstick" || i.tier === "lead")) expect(def.panels.length).toBeGreaterThan(0)
    for (const def of INDEXES.filter((i) => i.tier === "lead")) expect(def.leadMode).toBeDefined()
    expect(indexBySlug("lipstick")?.leadMode).toBe("share-rose")
  })

  it("every index has its story and sources filled in", () => {
    for (const def of INDEXES) {
      for (const text of [def.name, def.hook, def.measures, def.origin, def.right, def.wrong, def.early]) expect(text.trim()).not.toBe("")
      expect(def.sources.length).toBeGreaterThan(0)
    }
  })

  it("only uses FRED ids and SEC CIKs the fetchers accept", () => {
    for (const p of INDEXES.flatMap((i) => i.panels)) {
      const s = p.source
      if (s.kind === "fred") expect(s.id).toMatch(/^[A-Z0-9]+$/)
      if (s.kind === "sec") expect(s.cik).toMatch(/^\d{1,10}$/)
      if (s.kind === "share") expect(`${s.num}${s.den}`).toMatch(/^[A-Z0-9]+$/)
    }
  })

  it("side-list notes for static indexes count their own data", () => {
    expect(indexBySlug("skyscrapers")?.listNote).toBe("14 towers")
    expect(indexBySlug("waffle-house")?.listNote).toBe("6 storms")
    expect(indexBySlug("super-bowl")?.listNote).toBe("39 of 59")
  })

  // Live counts sit right below this copy, so typed claims about the live data could end up contradicting them.
  it("story copy makes no claims about the live series that our count could contradict", () => {
    expect(indexBySlug("rv-shipments")!.wrong).not.toMatch(/halved/)
    expect(indexBySlug("lipstick")!.right).not.toMatch(/rose during the recessions/)
    expect(indexBySlug("haircuts")!.right).not.toMatch(/peaked/)
    for (const def of INDEXES) for (const text of [def.right, def.wrong]) expect(text).not.toMatch(/by our count/i)
    expect(indexBySlug("truck-freight")!.wrong).not.toMatch(/\d+ months running/)
  })

  // FRED rebased industrial production to 2022 = 100, and all three of these series are seasonally adjusted.
  it("chart notes give the production indexes' current base year and adjustment", () => {
    for (const slug of ["rv-shipments", "cardboard-boxes"]) {
      const note = indexBySlug(slug)!.chartNote
      expect(note).toContain("2022 = 100")
      expect(note).not.toContain("2017")
    }
    expect(indexBySlug("rv-shipments")!.chartNote).toMatch(/both seasonally adjusted/i)
  })

  it("indexBySlug rejects unknown slugs", () => {
    expect(indexBySlug("big-mac")).toBeNull()
    expect(indexBySlug("")).toBeNull()
    expect(indexBySlug("rv-shipments")?.name).toBe("RV shipments")
  })
})

describe("static data", () => {
  it("the Super Bowl tally matches Koppett's rule", () => {
    expect(superBowlTally(GAMES.filter((g) => !g.provisional))).toEqual({ hits: 39, total: 59, up: 44 })
  })

  it("has 59 completed games and 2026 as provisional", () => {
    expect(GAMES).toHaveLength(60)
    expect(GAMES.filter((g) => g.provisional).map((g) => g.date)).toEqual(["2026-02-08"])
  })

  it("lists 14 record towers plus Jeddah as pending", () => {
    expect(TOWERS).toHaveLength(15)
    expect(TOWERS.filter((t) => t.pending).map((t) => t.name)).toEqual(["Jeddah Tower"])
    expect(TOWERS[0].name).toBe("Pulitzer")
    expect(TOWERS[13]).toMatchObject({ name: "Burj Khalifa", announced: "2003-02", opened: "2010-01" })
  })

  it("has six dated storms", () => {
    expect(STORMS).toHaveLength(6)
    expect(STORMS[0]).toMatchObject({ date: "2004-08", level: "yellow" })
  })

  it("champagne points are the Comité figures, with no invented years", () => {
    expect(CHAMPAGNE.map((c) => c.year)).toEqual([2008, 2009, 2012, 2019, 2020, 2022, 2023, 2024, 2025])
    expect(CHAMPAGNE.find((c) => c.year === 2008)?.bottles).toBe(322.64)
    expect(CHAMPAGNE.find((c) => c.year === 2020)?.bottles).toBeNull()
  })
})

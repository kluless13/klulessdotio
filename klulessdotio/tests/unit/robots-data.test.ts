import { describe, expect, it } from "vitest"
import world from "@/lib/robots/world.json"
import {
  COUNTRY_NAMES,
  DATA,
  STAGES,
  arcsOf,
  byCountry,
  citeOf,
  countriesOf,
  filterByStage,
  pinRadius,
  placeCounts,
  recordsAtPlace,
  recordsInCountry,
  routeLabel,
  unplaced,
  type MapRecord,
} from "@/lib/robots/data"
import { FAQ, ROBOTS_PITCH, ROBOTS_TITLE } from "@/lib/robots/content"
import { llmsTxt, sitemapEntries } from "@/lib/writing/feeds"
import { clampView, zoomAt } from "@/components/robots/useViewBox"

const byId = (id: string) => DATA.records.find((r) => r.id === id) as MapRecord

describe("robot map data", () => {
  it("holds the 96 case register records, 12 labour studies and 6 pay and rights notes", () => {
    expect(DATA.records.filter((r) => r.group === "case")).toHaveLength(96)
    expect(DATA.records.filter((r) => r.group === "labor")).toHaveLength(12)
    expect(DATA.rights).toHaveLength(6)
    expect(DATA.readout.length).toBeGreaterThan(0)
    expect(new Set(DATA.records.map((r) => r.id)).size).toBe(DATA.records.length)
  })

  it("skips B38, which the register never printed", () => {
    expect(DATA.records.some((r) => r.id === "B38")).toBe(false)
    expect(byId("B37").title).toBe("Figure AI / BMW")
    expect(byId("B39")).toBeDefined()
  })

  it("gives every record and note at least one http source", () => {
    for (const r of [...DATA.records, ...DATA.rights]) {
      expect(r.sources.length, r.id).toBeGreaterThan(0)
      for (const s of r.sources) expect(s.url, r.id).toMatch(/^https?:\/\//)
    }
  })

  it("points every place key at a known place, with a projected point inside the map", () => {
    for (const r of DATA.records) for (const k of [...r.from, ...r.to]) expect(DATA.places[k], `${r.id} ${k}`).toBeDefined()
    for (const p of Object.values(DATA.places)) {
      expect(p.x).toBeGreaterThan(0)
      expect(p.x).toBeLessThan(world.width)
      expect(p.y).toBeGreaterThan(0)
      expect(p.y).toBeLessThan(world.height)
      expect(COUNTRY_NAMES[p.country]).toBeDefined()
    }
  })

  it("has a drawn country shape for every country a record touches", () => {
    const drawn = new Set(world.countries.map((c) => c.id))
    for (const iso of new Set(Object.values(DATA.places).map((p) => p.country))) expect(drawn.has(iso), iso).toBe(true)
  })

  it("has an arc drawn for every from and to pair at different places", () => {
    for (const key of arcsOf(DATA.records)) expect(DATA.arcs[key], key).toMatch(/^M[\d.]/)
  })

  it("uses only the five evidence stages, and puts every labour study under worker outcomes", () => {
    const keys = new Set(STAGES.map((s) => s.key))
    for (const r of DATA.records) expect(keys.has(r.stage), r.id).toBe(true)
    for (const r of DATA.records.filter((x) => x.group === "labor")) expect(r.stage).toBe("outcomes")
  })

  it("says why a record sits where it does: a named site, a head office, a study sample, or nowhere", () => {
    for (const r of DATA.records) {
      const placed = r.from.length + r.to.length > 0
      expect(placed ? r.basis !== null : r.basis === null, r.id).toBe(true)
    }
  })

  it("keeps the anchor cases where the research puts them", () => {
    expect(byId("A01").from).toEqual(["manila"])
    expect(countriesOf(byId("A01"))).toEqual(["PHL", "USA"])
    expect(byId("B68").from).toEqual(["manila"])
    expect(byId("B68").to).toEqual(["tokyo"])
    expect(byId("B06").basis).toBe("site")
    expect(DATA.places[byId("B06").from[0]].label).toContain("Karur")
  })

  it("has no em dashes in what the page shows", () => {
    expect(JSON.stringify(DATA)).not.toContain("—")
    expect(ROBOTS_TITLE + ROBOTS_PITCH).not.toMatch(/[–—]/)
  })
})

describe("robot map helpers", () => {
  const sample = [byId("A01"), byId("B68"), byId("A16"), byId("B27")]

  it("finds records by place on either end of a flow", () => {
    expect(recordsAtPlace(sample, "manila").map((r) => r.id)).toEqual(["A01", "B68"])
    expect(recordsAtPlace(sample, "tokyo").map((r) => r.id)).toEqual(["B68"])
  })

  it("finds records by country", () => {
    expect(recordsInCountry(sample, "PHL").map((r) => r.id)).toEqual(["A01", "B68"])
    expect(recordsInCountry(sample, "KOR").map((r) => r.id)).toEqual(["A16"])
  })

  it("counts places once per record and sorts the busiest first", () => {
    const counts = placeCounts(sample)
    expect(counts[0]).toEqual({ key: "manila", count: 2 })
    expect(counts.find((c) => c.key === "seoul")).toEqual({ key: "seoul", count: 1 })
  })

  it("filters by stage", () => {
    expect(filterByStage(sample, new Set(["operating"])).map((r) => r.id)).toEqual(["B68"])
    expect(filterByStage(sample, new Set())).toEqual([])
  })

  it("skips same-place arcs", () => {
    expect(arcsOf(sample)).toEqual(["manila>usa", "manila>tokyo"])
  })

  it("lists records with no place apart, and leaves them out of the country index", () => {
    expect(unplaced(sample).map((r) => r.id)).toEqual(["B27"])
    expect(byCountry(sample).flatMap((g) => g.records.map((r) => r.id))).not.toContain("B27")
  })

  it("names a record's route", () => {
    expect(routeLabel(byId("B68"))).toBe("Metro Manila to Tokyo")
    expect(routeLabel(byId("A16"))).toBe("Seoul")
    expect(routeLabel(byId("B27"))).toBeNull()
  })

  it("grows pin area with the count", () => {
    expect(pinRadius(4) - 3).toBeCloseTo((pinRadius(1) - 3) * 2)
  })
})

describe("map view", () => {
  it("never zooms out past the whole world or in past 8x", () => {
    expect(clampView({ x: -50, y: -50, w: 2000, h: 1040 }, 1000, 520)).toEqual({ x: 0, y: 0, w: 1000, h: 520 })
    expect(clampView({ x: 0, y: 0, w: 10, h: 5.2 }, 1000, 520).w).toBe(125)
  })

  it("keeps the point under the cursor still while zooming", () => {
    const v = zoomAt({ x: 0, y: 0, w: 1000, h: 520 }, 2, 250, 130, 1000, 520)
    expect(v).toEqual({ x: 125, y: 65, w: 500, h: 260 })
  })
})

describe("robot map in the feeds", () => {
  it("is in the sitemap and llms.txt", () => {
    expect(sitemapEntries([]).map((e) => e.url)).toContain("https://1tx.dev/robot-training-data")
    expect(llmsTxt([])).toContain("## Robot training data\n\n- [Who gets paid to teach a robot?](https://1tx.dev/robot-training-data)")
  })
})

describe("common questions", () => {
  it("cites only records and notes that exist, each with a source", () => {
    for (const f of FAQ) {
      expect(f.cites.length, f.q).toBeGreaterThan(0)
      for (const id of f.cites) expect(citeOf(id), `${f.q} ${id}`).not.toBeNull()
    }
    expect(citeOf("B38")).toBeNull()
  })

  it("leads with the searched phrases and has no dashes", () => {
    expect(ROBOTS_TITLE.startsWith("Robot training data")).toBe(true)
    expect(ROBOTS_PITCH).toContain("teleoperators")
    expect(FAQ.map((f) => f.q)).toContain("What is robot teleoperation?")
    for (const f of FAQ) expect(f.q + f.a, f.q).not.toMatch(/[\u2013\u2014]/)
  })
})

import { describe, expect, it } from "vitest"
import { ideasFor, outcomeFor, type Idea } from "@/lib/curve/belly/ideas"
import type { BellyExample } from "@/lib/curve/types"
import { fixtureSnapshot as s } from "./curve-fixture"

const ex = (kind: "cheap" | "rich", fly: number, after: number | null): BellyExample => ({
  kind,
  day: "2024-03-12",
  fly,
  pct: 91.2,
  after: after === null ? null : { day: "2024-06-13", fly: after },
})

describe("snapshot belly examples", () => {
  it("finds spells in the 10-year history, newest first, at most two per kind", () => {
    const list = s.belly.examples
    expect(list.length).toBeGreaterThan(0)
    expect(list.length).toBeLessThanOrEqual(4)
    expect(list.map((e) => e.day)).toEqual([...list.map((e) => e.day)].sort().reverse())
    expect(list.filter((e) => e.kind === "cheap").length).toBeLessThanOrEqual(2)
    list.forEach((e) => {
      expect(e.day <= s.asof).toBe(true)
      expect(Number.isFinite(e.fly)).toBe(true)
      expect(e.kind === "cheap" ? e.pct >= 85 : e.pct <= 15).toBe(true)
      if (e.after) expect(e.after.day <= s.asof && e.after.day > e.day).toBe(true)
    })
  })

  it("pins what the fixture gives", () => {
    expect(s.belly.examples.map((e) => [e.kind, e.day, Math.round(e.fly), e.after?.day ?? null])).toEqual(PINNED)
  })
})

describe("outcomeFor", () => {
  it("cheap fly falling paid", () => {
    expect(outcomeFor(ex("cheap", 30, 12))).toEqual({ text: "3 months later the fly was +12bp: moved toward usual by 18bp.", verdict: "The trade would have paid." })
  })
  it("cheap fly rising lost", () => {
    expect(outcomeFor(ex("cheap", 30, 40))).toEqual({ text: "3 months later the fly was +40bp: moved further away by 10bp.", verdict: "The trade would have lost." })
  })
  it("rich fly rising paid", () => {
    expect(outcomeFor(ex("rich", -40, -25))).toEqual({ text: "3 months later the fly was −25bp: moved toward usual by 15bp.", verdict: "The trade would have paid." })
  })
  it("rich fly falling lost", () => {
    expect(outcomeFor(ex("rich", -40, -52))).toEqual({ text: "3 months later the fly was −52bp: moved further away by 12bp.", verdict: "The trade would have lost." })
  })
  it("is hidden without an after point", () => {
    expect(outcomeFor(ex("cheap", 30, null))).toBeNull()
  })
  it("calls an unmoved fly a wash", () => {
    expect(outcomeFor(ex("cheap", 30, 30.2))?.verdict).toBe("The trade would have broken even.")
  })
})

describe("ideasFor", () => {
  const sig = (label: string) => ({ ...s.signals.belly, label })
  const find = (list: Idea[], id: string) => list.find((i) => i.id === id)!

  it("starts with Today and says there is no trade when usual", () => {
    const list = ideasFor(s.belly, sig("Usual"), s.asof)
    expect(list[0]).toMatchObject({ id: "today", pill: "Today", trade: null, outcome: null })
    expect(list[0].saw).toBe("Nothing stretched: no trade until the fly leaves the usual range.")
  })

  it("builds Today from the live label", () => {
    const cheap = ideasFor(s.belly, { ...sig("Cheap"), value: 31, pct: 90 }, s.asof)[0]
    expect(cheap.saw).toBe("Today: the fly is +31bp, the 90th percentile. The 5Y looks cheap against the 2Y and 10Y.")
    expect(cheap.trade).toMatch(/^Buy the 5Y, sell the 2Y and 10Y around it/)
    const rich = ideasFor(s.belly, { ...sig("Rich"), value: -31, pct: 10 }, s.asof)[0]
    expect(rich.saw).toContain("−31bp, the 10th percentile. The 5Y looks rich")
    expect(rich.trade).toMatch(/^Sell the 5Y, buy the 2Y and 10Y around it/)
  })

  it("labels examples pills and describes what the fly saw", () => {
    const belly = { ...s.belly, examples: [ex("rich", -40, -25), ex("cheap", 30, null)] }
    const list = ideasFor(belly, sig("Usual"), s.asof)
    expect(list.map((i) => i.pill)).toEqual(["Today", "Rich, Mar 2024", "Cheap, Mar 2024"])
    expect(find(list, "rich-2024-03-12").saw).toBe("12 Mar 2024: the fly was −40bp, the 91st percentile. The 5Y looked rich against the 2Y and 10Y.")
    expect(find(list, "cheap-2024-03-12").outcome).toBeNull()
  })
})

const PINNED: [string, string, number, string | null][] = [
  ["rich", "2025-06-25", -37, "2025-09-24"],
  ["rich", "2025-05-30", -38, "2025-08-29"],
  ["cheap", "2022-09-26", 15, "2022-12-28"],
  ["cheap", "2021-09-17", 16, "2021-12-20"],
]

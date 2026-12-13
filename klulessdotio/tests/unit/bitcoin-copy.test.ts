import { describe, expect, it } from "vitest"
import {
  BEING_DONE,
  EXPOSED_ROWS,
  FAQ,
  HEADLINE_STATS,
  NEWS,
  QUBIT_ROWS,
  SHORT_ANSWER,
  SOURCES,
  USES,
} from "@/lib/bitcoin/copy"

/** Every string anywhere inside a value. */
function strings(value: unknown): string[] {
  if (typeof value === "string") return [value]
  if (Array.isArray(value)) return value.flatMap(strings)
  if (value && typeof value === "object") return Object.values(value).flatMap(strings)
  return []
}

const ALL = { BEING_DONE, EXPOSED_ROWS, FAQ, HEADLINE_STATS, NEWS, QUBIT_ROWS, SHORT_ANSWER, SOURCES, USES }
const sourceIds = new Set(SOURCES.map((s) => s.id))

describe("bitcoin page copy", () => {
  it("has no dashes and no price talk anywhere", () => {
    for (const s of strings(ALL)) {
      expect(s, s).not.toMatch(/[–—]/)
      expect(s, s).not.toMatch(/\bprices?\b/i)
      expect(s, s).not.toMatch(/\$\d[\d,.]*\s*k?\s*(per|\/)\s*(BTC|bitcoin)/i)
    }
  })

  it("points every number at a source that exists", () => {
    const used = [...NEWS.sourceIds, ...QUBIT_ROWS.map((r) => r.sourceId), ...EXPOSED_ROWS.map((r) => r.sourceId)]
    for (const id of used) expect(sourceIds.has(id), id).toBe(true)
    expect(new Set(SOURCES.map((s) => s.id)).size).toBe(SOURCES.length)
  })

  it("gives every source an https link and a date", () => {
    for (const s of SOURCES) {
      expect(s.url, s.id).toMatch(/^https:\/\//)
      expect(s.date, s.id).toMatch(/^\d{4}(-\d{2}){0,2}$/)
    }
  })

  it("answers in signatures, briefly", () => {
    expect(SHORT_ANSWER).toMatch(/signatures/)
    expect(SHORT_ANSWER.length).toBeLessThan(320)
  })

  it("has the questions people search for", () => {
    expect(FAQ.length).toBeGreaterThanOrEqual(4)
    expect(FAQ.map((f) => f.q)).toContain("Can quantum computers break Bitcoin?")
    expect(FAQ.map((f) => f.q)).toContain("Does Bitcoin use encryption?")
  })

  it("shows today's best chip next to the estimates", () => {
    expect(QUBIT_ROWS.some((r) => r.physical === 105 && r.today)).toBe(true)
    expect(QUBIT_ROWS.some((r) => r.highlight)).toBe(true)
  })

  it("dates the news box", () => {
    expect(NEWS.updated).toBe("2026-12-13")
    expect(NEWS.title).toBe("December 2026: what happened")
    expect(USES.map((u) => u.tool)).toEqual(["Signatures", "Hashes", "Encryption"])
    expect(BEING_DONE.length).toBeGreaterThanOrEqual(4)
    expect(HEADLINE_STATS.length).toBe(4)
  })
})

describe("shortDate", () => {
  it("formats full dates, months and bare years", async () => {
    const { shortDate } = await import("@/lib/bitcoin/format")
    expect(shortDate("2026-12-02")).toBe("2 Dec 2026")
    expect(shortDate("2025-05")).toBe("May 2025")
    expect(shortDate("2019")).toBe("2019")
  })
})

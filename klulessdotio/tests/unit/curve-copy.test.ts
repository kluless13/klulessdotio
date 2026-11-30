import { describe, expect, it } from "vitest"
import { readFileSync } from "node:fs"
import path from "node:path"
import { copy } from "@/lib/curve/copy"
import { fmtDay, ordinal } from "@/lib/curve/copy/format"
import { parseFomcCalendar } from "@/lib/curve/fomc"
import { parseFredCsv } from "@/lib/curve/fred"
import { buildSnapshot } from "@/lib/curve/snapshot"
import { SERIES, type CurveSnapshot, type Series, type SeriesId } from "@/lib/curve/types"

const root = path.join(process.cwd(), "tests/fixtures/curve")
const data = Object.fromEntries(
  SERIES.map((id) => [id, parseFredCsv(readFileSync(path.join(root, `fred/${id}.csv`), "utf8"))]),
) as Record<SeriesId, Series>
const meetings = parseFomcCalendar(readFileSync(path.join(root, "fomccalendars.html"), "utf8"))
const snap = buildSnapshot(data, meetings, "2026-11-25", "3m")
const c = copy(snap)

const strings = (v: unknown): string[] =>
  typeof v === "string" ? [v] : v && typeof v === "object" ? Object.values(v).flatMap(strings) : []

describe("ordinal", () => {
  it("handles suffixes", () => {
    expect([1, 2, 3, 11, 12, 13, 22, 52, 84].map(ordinal)).toEqual([
      "1st", "2nd", "3rd", "11th", "12th", "13th", "22nd", "52nd", "84th",
    ])
  })
})

describe("fmtDay", () => {
  it("omits the as-of year and keeps other years", () => {
    expect(fmtDay("2026-09-01", "2026-11-25")).toBe("1 Sep")
    expect(fmtDay("2025-12-08", "2026-11-25")).toBe("8 Dec 2025")
  })
})

describe("copy", () => {
  it("reads the front end", () => {
    expect(c.frontRead).toBe(
      "The 2Y sits 74bp above the Fed's 3.88% midpoint, higher than 84% of days in the last 10 years. Stretched since 1 Sep.",
    )
  })
  it("reads the belly", () => {
    expect(c.bellyRead).toBe(
      "The 5Y yields 8bp less than the average of the 2Y and 10Y. That's the 52nd percentile of the last 10 years: usual.",
    )
  })
  it("reads the belly gap as half the fly, through roundAway", () => {
    const at = (value: number) => copy({ ...snap, signals: { ...snap.signals, belly: { ...snap.signals.belly, value } } }).bellyRead
    expect(at(20)).toMatch(/^The 5Y yields 10bp more than the average of the 2Y and 10Y\./)
    expect(at(-15)).toMatch(/^The 5Y yields 8bp less than/)
    expect(at(0.8)).toMatch(/^The 5Y yields the same as the average/)
    expect(at(-1)).toMatch(/^The 5Y yields 1bp less than/)
  })
  it("reads the long end and bills", () => {
    expect(c.longRead).toMatch(/^The 10Y term premium is 0\.89%/)
    expect(c.longRead).toMatch(/Stretched since 8 Dec 2025\.$/)
    expect(c.billsRead).toBe(
      "The 1M bill yields 32bp above SOFR, higher than 97% of days since Apr 2018. Stretched since 12 Nov.",
    )
  })
  it("ranks bills from the first SOFR point, and says 10 years once SOFR covers the window", () => {
    expect(snap.bills!.from).toBe("2018-04-03")
    const covered = copy({ ...snap, bills: { ...snap.bills!, from: "2016-11-28" } })
    expect(covered.billsRead).toContain("higher than 97% of days in the last 10 years.")
  })
  it("names the meeting chip and hides it without a meeting", () => {
    expect(c.meetingChip).toBe("Hike priced for 9 Dec")
    expect(copy({ ...snap, nextMeeting: null }).meetingChip).toBeNull()
  })
  it("prices the chip from the 1 to 3 month slice at 12.5bp", () => {
    const at = (vsFed: number): CurveSnapshot => ({
      ...snap,
      expectations: {
        ...snap.expectations!,
        path: snap.expectations!.path.map((p) => (p.key === "m1to3" ? { ...p, vsFed } : { ...p, vsFed: 99 })),
      },
    })
    expect(copy(at(12.5)).meetingChip).toBe("Hike priced for 9 Dec")
    expect(copy(at(-12.5)).meetingChip).toBe("Cut priced for 9 Dec")
    expect(copy(at(12.4)).meetingChip).toBe("Hold priced for 9 Dec")
  })
  it("words low percentiles from the other side", () => {
    const sig = (value: number, pct: number) => ({ ...snap.signals.front!, value, pct })
    const lowFront = copy({ ...snap, signals: { ...snap.signals, front: sig(-10, 10) } })
    expect(lowFront.frontRead).toContain("10bp below the Fed's 3.88% midpoint, lower than 90% of days in the last 10 years.")
    const low = copy({ ...snap, signals: { ...snap.signals, long: sig(0.2, 20), bills: sig(5, 20) } })
    expect(low.longRead).toContain("lower than 80% of days")
    expect(low.billsRead).toContain("lower than 80% of days")
  })
  it("shows the chip date without a year across a year end", () => {
    const jan: CurveSnapshot = {
      ...snap,
      nextMeeting: "2027-01-28",
      expectations: {
        ...snap.expectations!,
        path: snap.expectations!.path.map((p) => (p.key === "m1to3" ? { ...p, vsFed: 30 } : p)),
      },
    }
    expect(copy(jan).meetingChip).toBe("Hike priced for 28 Jan")
  })
  it("states the expectations", () => {
    expect(c.expectHeadline).toBe("~3 hikes")
    expect(c.expectSub).toBe("priced within a year")
    expect(c.fedPricing).toBe("About 3 more 25bp hikes over the next 2 years.")
    expect(c.oneYearAgoRead).toBe("A year ago the curve priced about 2 25bp cuts over the next 2 years.")
  })
  it("words the fed pricing for cuts, one hike and none", () => {
    const at = (bp: number): CurveSnapshot => ({ ...snap, fedPath: { ...snap.fedPath!, oneYOneYVsFed: bp } })
    expect(copy(at(-50)).fedPricing).toBe("About 2 25bp cuts over the next 2 years.")
    expect(copy(at(25)).fedPricing).toBe("About 1 more 25bp hike over the next 2 years.")
    expect(copy(at(5)).fedPricing).toBe("No change priced over the next 2 years.")
  })
  it("reads the move", () => {
    expect(c.moveTitle).toBe("A bear flattener")
    expect(c.moveRead).toBe("The 2s10s spread fell 23bp, to +24bp.")
  })
  it("keeps the sign of an inverted 2s10s spread", () => {
    const at = (now: number, change: number): CurveSnapshot => ({
      ...snap,
      move: { ...snap.move, spreads: { ...snap.move.spreads, "2s10s": { now, change } } },
    })
    expect(copy(at(-100, 10)).moveRead).toBe("The 2s10s spread rose 10bp, to −100bp.")
    expect(copy(at(-100, -10)).moveRead).toBe("The 2s10s spread fell 10bp, to −100bp.")
    expect(copy(at(-100, 0.2)).moveRead).toBe("The 2s10s spread was unchanged, at −100bp.")
  })
  it("flags the steepener from the warning, not the class", () => {
    expect(c.steepenerNow).toBe("No warning · bear flattener")
    expect(c.steepenerRef).toBe("Warning · steepening twist")
  })
  it("gives the compare caption", () => {
    expect(c).not.toHaveProperty("blockChain")
    expect(c.compareCaption).toBe("vs 26 Aug 2026 · dashed lines show then")
  })
  it("gives since strings", () => {
    expect(c.since).toEqual({
      front: "Stretched since 1 Sep",
      belly: "Usual since 23 Sep 2025",
      long: "Stretched since 8 Dec 2025",
      bills: "Stretched since 12 Nov",
    })
  })
  it("returns null when the numbers are missing", () => {
    const bare: CurveSnapshot = {
      ...snap,
      fed: null,
      expectations: null,
      fedPath: null,
      bills: null,
      steepenerRef: null,
      signals: { ...snap.signals, front: null, long: null, bills: null },
    }
    const n = copy(bare)
    expect(n.frontRead).toBeNull()
    expect(n.longRead).toBeNull()
    expect(n.billsRead).toBeNull()
    expect(n.meetingChip).toBeNull()
    expect(n.expectHeadline).toBeNull()
    expect(n.fedPricing).toBeNull()
    expect(n.oneYearAgoRead).toBeNull()
    expect(n.steepenerRef).toBeNull()
    expect(n.since.front).toBeNull()
  })
  it("never emits an em dash, NaN or undefined", () => {
    const bad = /—|NaN|undefined|Infinity/
    for (const s of [...strings(c), ...strings(copy({ ...snap, nextMeeting: null }))]) expect(s).not.toMatch(bad)
    expect(strings(c).length).toBeGreaterThan(10)
  })
})

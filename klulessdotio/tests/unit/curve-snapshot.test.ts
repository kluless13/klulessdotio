import { describe, expect, it } from "vitest"
import { readFileSync } from "node:fs"
import path from "node:path"
import { parseFomcCalendar } from "@/lib/curve/fomc"
import { parseFredCsv } from "@/lib/curve/fred"
import { buildSnapshot, compareDay, latestCurveDay } from "@/lib/curve/snapshot"
import { SERIES, type Series, type SeriesId } from "@/lib/curve/types"

const root = path.join(process.cwd(), "tests/fixtures/curve")
const data = Object.fromEntries(
  SERIES.map((id) => [id, parseFredCsv(readFileSync(path.join(root, `fred/${id}.csv`), "utf8"))]),
) as Record<SeriesId, Series>
const meetings = parseFomcCalendar(readFileSync(path.join(root, "fomccalendars.html"), "utf8"))
const snap = buildSnapshot(data, meetings, "2026-11-25", "3m")

const near = (actual: number | null | undefined, expected: number, tol: number) => {
  expect(actual).not.toBeNull()
  expect(Math.abs((actual as number) - expected)).toBeLessThanOrEqual(tol)
}

describe("latestCurveDay", () => {
  it("is the latest day all core yields exist", () => expect(latestCurveDay(data)).toBe("2026-11-25"))
  it("falls back a day when the 10Y is a day behind", () => {
    const dgs10 = new Map([...data.DGS10].filter(([d]) => d < "2026-11-25"))
    expect(latestCurveDay({ ...data, DGS10: dgs10 })).toBe("2026-11-24")
  })
})

describe("compareDay", () => {
  it("steps back the window and lands on a data day", () => {
    expect(compareDay(data, "2026-11-25", "3m")).toBe("2026-08-26")
    expect(compareDay(data, "2026-11-25", "1y")).toBe("2025-11-25")
    expect(compareDay(data, "2026-11-25", "ytd")).toBe("2025-12-31")
    expect(compareDay(data, "2026-11-25", "1w")).toBe("2026-11-18")
  })
  it("uses the latest data day on or before a picked date", () => {
    expect(compareDay(data, "2026-11-25", { date: "2026-11-01" })).toBe("2026-10-30")
  })
})

describe("buildSnapshot", () => {
  it("carries the dates and curves", () => {
    expect(snap.asof).toBe("2026-11-25")
    expect(snap.compare).toBe("2026-08-26")
    expect(snap.vs).toBe("3m")
    expect(snap.curve["5Y"]).toBe(4.65)
    expect(snap.fed).toEqual({ upper: 4, lower: 3.75, mid: 3.875 })
  })

  it("reads the front end signal", () => {
    const s = snap.signals.front!
    near(s.value, 73.5, 0.1)
    near(s.pct, 84, 1)
    expect(s.label).toBe("Stretched")
    expect(s.since).toBe("2026-09-01")
    expect(s.changes).toContainEqual(expect.objectContaining({ day: "2026-09-01", to: "Stretched" }))
    expect(s.changes.every((c) => c.day >= snap.compare)).toBe(true)
  })

  it("reads the long end and belly signals", () => {
    expect(snap.signals.long!.label).toBe("Stretched")
    expect(snap.signals.long!.pct).toBeGreaterThanOrEqual(97)
    expect(snap.signals.long!.since).toBe("2025-12-08")
    near(snap.signals.belly.value, -16, 0.5)
    expect(snap.signals.belly.label).toBe("Usual")
  })

  it("reads bills against SOFR", () => {
    near(snap.signals.bills!.value, 32, 0.5)
    near(snap.signals.bills!.pct, 97, 1)
    const ladder = Object.fromEntries(snap.bills!.ladder.map((r) => [r.tenor, r]))
    near(ladder["1M"].spread, 32, 0.5)
    near(ladder["3M"].spread, 39, 0.5)
    near(ladder["6M"].spread, 49, 0.5)
    near(ladder["1Y"].spread, 61, 0.5)
    expect(snap.bills!.sofr).toBe(3.95)
  })

  it("builds the expectations path", () => {
    const rates = snap.expectations!.path.map((p) => p.rate)
    ;[4.27, 4.38, 4.54, 4.68, 4.66, 4.7].forEach((r, i) => near(rates[i], r, 0.01))
    expect(snap.expectations!.headline).toBe("~3 hikes")
    expect(snap.expectations!.yearAgo!.day).toBe("2025-11-25")
    near(snap.expectations!.yearAgo!.path[4].vsFed, -61, 1)
    expect(snap.expectations!.then!.day).toBe("2026-08-26")
  })

  it("classifies the curve move", () => {
    expect(snap.move.class).toBe("Bear flattener")
    near(snap.move.spreads["2s10s"].now, 24, 0.5)
    near(snap.move.spreads["2s10s"].change, -23, 0.5)
  })

  it("watches for a steepener", () => {
    near(snap.steepener.fedMid, 25, 0.5)
    near(snap.steepener.threeM, 49, 0.5)
    near(snap.steepener.thirtyY, 6, 0.5)
    expect(snap.steepener.warning).toBe(false)
  })

  it("carries the fixed Sep 2024 to Jan 2025 steepener reference row", () => {
    const ref = snap.steepenerRef!
    expect(ref).not.toBeNull()
    expect(Math.round(ref.fedMid!)).toBe(-100)
    expect(Math.round(ref.threeM)).toBe(-59)
    expect(Math.round(ref.thirtyY)).toBe(102)
    // warning (Fed fell, 30Y rose) is what copy renders as "Warning · steepening twist"; the 2Y rose, so the move class differs
    expect(ref.warning).toBe(true)
    expect(ref.class).toBe("Bear steepener")
  })

  it("drops the steepener reference row when its window has no data", () => {
    const late = new Map([...data.DGS30].filter(([d]) => d > "2025-01-14"))
    const thin = buildSnapshot({ ...data, DGS30: late }, meetings, "2026-11-25", "3m")
    expect(thin.steepenerRef).toBeNull()
    expect(buildSnapshot(data, meetings, "2024-12-02", "1m").steepenerRef).toBeNull()
  })

  it("lists Fed moves and episodes up to the as-of day", () => {
    expect(snap.moves).toContainEqual({ day: "2026-09-16", bp: 25 })
    expect(snap.moves).toContainEqual({ day: "2024-09-18", bp: -50 })
    expect(snap.episodes[0].label).toBe("First hike, Sep 2026")
    expect(snap.nextMeeting).toBe("2026-12-09")
  })

  it("keeps newer episodes after jumping back, while moves stop at the as-of day", () => {
    const past = buildSnapshot(data, meetings, "2024-09-17", "1m")
    expect(past.episodes.map((e) => e.day)).toEqual(snap.episodes.map((e) => e.day))
    expect(past.episodes[0].label).toBe("First hike, Sep 2026")
    expect(past.moves.every((m) => m.day <= "2024-09-17")).toBe(true)
  })

  it("splits the belly pull", () => {
    near(snap.belly.pull!.front, 67, 2)
    near(snap.belly.pull!.front + snap.belly.pull!.long, 100, 0.01)
  })

  it("scores STIR priced against delivered", () => {
    const row = snap.stir!.find((r) => r.month === "2022-05")!
    near(row.surprise, 140, 2)
    const recent = snap.stir!.filter((r) => r.month >= "2025-12")
    expect(recent.length).toBeGreaterThan(0)
    expect(recent.every((r) => r.surprise === null && r.delivered === null)).toBe(true)
  })

  it("carries history up to the as-of day", () => {
    const { twoY, fedUpper, fedLower, fly, tp, billSpread } = snap.history
    expect(twoY[0][0] < "2014-01-10").toBe(true)
    expect(twoY.at(-1)).toEqual(["2026-11-25", 4.61])
    expect(fedUpper.length).toBe(twoY.length)
    expect(fedLower.at(-1)).toEqual(["2026-11-25", 3.75])
    expect(fly[0][0] >= "2025-11-25").toBe(true)
    expect(tp[0][0] >= "2024-07-01").toBe(true)
    expect(billSpread[0][0] >= "2026-05-25").toBe(true)
  })

  it("lists every data day for the date picker, up to the latest", () => {
    expect(snap.days.at(-1)).toBe("2026-11-25")
    expect(snap.days).toContain("2026-11-24")
    expect(snap.days).not.toContain("2026-11-11")
    expect(snap.days).not.toContain("2026-11-21")
    expect(buildSnapshot(data, meetings, "2024-09-17", "1m").days.at(-1)).toBe("2026-11-25")
  })

  it("is plain JSON", () => {
    expect(JSON.parse(JSON.stringify(snap))).toEqual(snap)
  })

  it("is as of a past day when asked", () => {
    const past = buildSnapshot(data, meetings, "2024-09-17", "1m")
    expect(past.curve["2Y"]).toBe(data.DGS2.get("2024-09-17"))
    expect(past.moves.every((m) => m.day <= "2024-09-17")).toBe(true)
    expect(past.history.twoY.at(-1)![0]).toBe("2024-09-17")
    expect(past.nextMeeting).toBe("2024-09-18")
  })

  it("drops sections whose series failed to load", () => {
    const empty = new Map<string, number>()
    const thin = buildSnapshot(
      { ...data, SOFR: empty, THREEFYTP10: empty, DFEDTARU: empty, DFEDTARL: empty, DGS1MO: empty },
      [],
      "2026-11-25",
      "3m",
    )
    expect(thin.fed).toBeNull()
    expect(thin.signals.front).toBeNull()
    expect(thin.signals.long).toBeNull()
    expect(thin.signals.bills).toBeNull()
    expect(thin.bills).toBeNull()
    expect(thin.expectations).toBeNull()
    expect(thin.stir).toBeNull()
    expect(thin.fedPath).toBeNull()
    expect(thin.moves).toEqual([])
    expect(thin.nextMeeting).toBeNull()
    expect(thin.signals.belly.label).toBe("Usual")
    expect(Number.isFinite(thin.curve["1M"])).toBe(true)
    expect(thin.filled).toEqual(["1M"])
  })
})

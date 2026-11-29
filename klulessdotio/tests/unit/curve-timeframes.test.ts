import { describe, expect, it } from "vitest"
import { timeframes } from "@/lib/curve/timeframes"
import { SERIES, type Series, type SeriesId } from "@/lib/curve/types"
import { fixtureData, fixtureSnapshot } from "./curve-fixture"

const byVs = (vs: string) => timeframes(fixtureData, fixtureSnapshot.asof).find((t) => t.vs === vs)!
const rounded = (vs: string) => Object.values(byVs(vs).changes).map(Math.round)

describe("timeframes", () => {
  it("returns the six timeframes in order", () => {
    expect(timeframes(fixtureData, fixtureSnapshot.asof).map((t) => t.vs)).toEqual(["1w", "1m", "3m", "ytd", "1y", "5y"])
  })

  it("orders the changes 2Y, 10Y, 30Y and classes them", () => {
    expect(rounded("1w")).toEqual([-19, -22, -17])
    expect(byVs("1w").class).toBe("Parallel fall")
    expect(rounded("5y")).toEqual([397, 321, 328])
    expect(byVs("5y").class).toBe("Bear flattener")
  })

  it("carries the then-day and all 11 tenors", () => {
    const t = byVs("1y")
    expect(t.day).toBe("2025-11-25")
    expect(Object.keys(t.curve)).toHaveLength(11)
  })

  it("agrees with the snapshot for the 3m window", () => {
    expect(byVs("3m").day).toBe(fixtureSnapshot.compare)
    expect(byVs("3m").changes["2Y"]).toBeCloseTo(fixtureSnapshot.move.changes["2Y"], 6)
  })

  it("skips a timeframe it cannot build and never throws", () => {
    const empty = Object.fromEntries(SERIES.map((id) => [id, new Map() as Series])) as Record<SeriesId, Series>
    expect(timeframes(empty, "2026-11-25")).toEqual([])
  })
})

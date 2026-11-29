import { describe, expect, it } from "vitest"
import { parseQuery, toQuery } from "@/lib/curve/query"

const LATEST = "2026-11-25"
const DAYS = ["2026-11-19", "2026-11-20", "2026-11-23", "2026-11-24", "2026-11-25"]

describe("parseQuery", () => {
  it("returns the defaults for an empty query", () => {
    expect(parseQuery({}, LATEST)).toEqual({
      asof: LATEST,
      vs: "3m",
      preset: "classic",
      cuts: [],
      seg: "front",
      fe: "ytd",
    })
  })

  it("snaps a future or weekend asof back to the latest day", () => {
    expect(parseQuery({ asof: "2026-11-29" }, LATEST).asof).toBe("2026-11-25")
  })

  it("snaps a weekend asof back to the previous data day when given the day list", () => {
    expect(parseQuery({ asof: "2026-11-22" }, LATEST, DAYS).asof).toBe("2026-11-20")
  })

  it("keeps a real data day", () => {
    expect(parseQuery({ asof: "2026-11-23" }, LATEST, DAYS).asof).toBe("2026-11-23")
  })

  it("falls back to latest for junk asof", () => {
    expect(parseQuery({ asof: "banana" }, LATEST).asof).toBe(LATEST)
    expect(parseQuery({ asof: "2026-02-31" }, LATEST).asof).toBe(LATEST)
  })

  it("accepts named and dated vs, rejects the rest", () => {
    expect(parseQuery({ vs: "1y" }, LATEST).vs).toBe("1y")
    expect(parseQuery({ vs: "2026-06-01" }, LATEST).vs).toEqual({ date: "2026-06-01" })
    expect(parseQuery({ vs: "2026-12-01" }, LATEST).vs).toBe("3m")
    expect(parseQuery({ vs: "2026-11-25" }, LATEST).vs).toBe("3m")
    expect(parseQuery({ vs: "10y" }, LATEST).vs).toBe("3m")
  })

  it("keeps only valid, deduplicated, sorted cuts", () => {
    expect(parseQuery({ cut: "7,0,40,7" }, LATEST).cuts).toEqual([7])
    expect(parseQuery({ cut: "10,2,abc,0.5,29,30" }, LATEST).cuts).toEqual([0.5, 2, 10, 29])
  })

  it("falls back on bad seg, preset and fe", () => {
    const q = parseQuery({ seg: "x", preset: "y", fe: "z" }, LATEST)
    expect([q.seg, q.preset, q.fe]).toEqual(["front", "classic", "ytd"])
    expect(parseQuery({ seg: "long", preset: "yearly", fe: "10y" }, LATEST)).toMatchObject({
      seg: "long",
      preset: "yearly",
      fe: "10y",
    })
  })

  it("reads a custom fe range only when from is before to", () => {
    expect(parseQuery({ fe: "2020-01-01..2024-01-01" }, LATEST).fe).toEqual({ from: "2020-01-01", to: "2024-01-01" })
    expect(parseQuery({ fe: "2024-01-01..2020-01-01" }, LATEST).fe).toBe("ytd")
    expect(parseQuery({ fe: "2024-01-01..nope" }, LATEST).fe).toBe("ytd")
  })

  it("uses the first element of an array value", () => {
    expect(parseQuery({ seg: ["belly", "long"] }, LATEST).seg).toBe("belly")
  })
})

describe("toQuery", () => {
  it("is empty for the defaults", () => {
    expect(toQuery(parseQuery({}, LATEST))).toBe("")
    expect(toQuery(parseQuery({}, LATEST), LATEST)).toBe("")
  })

  it("round-trips a full state", () => {
    const params = {
      asof: "2026-11-23",
      vs: "2026-06-01",
      preset: "custom",
      cut: "2,10",
      seg: "belly",
      fe: "2020-01-01..2024-01-01",
    }
    const state = parseQuery(params, LATEST, DAYS)
    const qs = toQuery(state, LATEST)
    expect(Object.fromEntries(new URLSearchParams(qs))).toEqual(params)
    expect(parseQuery(Object.fromEntries(new URLSearchParams(qs)), LATEST, DAYS)).toEqual(state)
  })

  it("omits only the defaults", () => {
    expect(toQuery({ ...parseQuery({}, LATEST), seg: "long" }, LATEST)).toBe("seg=long")
  })
})

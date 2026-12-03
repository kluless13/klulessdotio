import { describe, expect, it } from "vitest"
import { runs } from "@/lib/indexes/chartScale"

const pts = (months: string[]) => months.map((month, i) => ({ month, value: i }))

describe("runs", () => {
  it("splits a monthly series where a month is missing, so the line doesn't bridge the gap", () => {
    const out = runs(pts(["2020-01", "2020-02", "2020-04", "2020-05"]), 1)
    expect(out.map((r) => r.map((p) => p.month))).toEqual([
      ["2020-01", "2020-02"],
      ["2020-04", "2020-05"],
    ])
  })

  it("treats three months as the normal step for a quarterly series", () => {
    const out = runs(pts(["2020-03", "2020-06", "2020-09", "2021-03"]), 3)
    expect(out.map((r) => r.length)).toEqual([3, 1])
  })

  it("keeps an unbroken series as one run and an empty one as none", () => {
    expect(runs(pts(["2020-01", "2020-02", "2020-03"]), 1)).toHaveLength(1)
    expect(runs([], 1)).toEqual([])
  })
})

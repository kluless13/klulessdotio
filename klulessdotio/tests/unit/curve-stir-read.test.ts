import { describe, expect, it } from "vitest"
import { stirRead } from "@/lib/curve/front/stir"
import type { StirRow } from "@/lib/curve/types"

const row = (month: string, surprise: number | null): StirRow => ({ month, priced: 0, delivered: surprise === null ? null : surprise, surprise })

describe("stirRead", () => {
  it("finds the latest judged month and the largest surprise each way", () => {
    const r = stirRead([row("2019-06", -80), row("2022-03", 140), row("2024-10", 12), row("2025-11", null)])
    expect(r.latest).toEqual({ month: "2024-10", label: "Oct 2024", surprise: 12 })
    expect(r.biggestUp?.label).toBe("Mar 2022")
    expect(r.biggestDown?.label).toBe("Jun 2019")
  })

  it("hides a side with no surprise that way, and copes with nothing judged", () => {
    expect(stirRead([row("2020-01", 30)]).biggestDown).toBeNull()
    expect(stirRead([row("2025-11", null)])).toEqual({ latest: null, biggestUp: null, biggestDown: null })
  })
})

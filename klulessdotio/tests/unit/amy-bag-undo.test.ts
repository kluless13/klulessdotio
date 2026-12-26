import { describe, expect, it } from "vitest"
import { UNDO_MS, mergeRows, pausePending, remainingAt, resumePending, secondsLeft, startPending } from "@/components/amy/cart/undo-logic"

describe("undo timing", () => {
  it("counts ten seconds down from the tap", () => {
    const p = startPending({ key: "reading:birth-chart", index: 1, title: "Birth chart reading" }, 1000)
    expect(UNDO_MS).toBe(10_000)
    expect(remainingAt(p, 1000)).toBe(10_000)
    expect(remainingAt(p, 7000)).toBe(4000)
    expect(remainingAt(p, 20_000)).toBe(0)
    expect(secondsLeft(p, 7000)).toBe(4)
    expect(secondsLeft(p, 7001)).toBe(3)
  })

  it("pauses while hovered and carries on after", () => {
    const p = startPending({ key: "guide:aries", index: 0, title: "Aries guide" }, 0)
    const paused = pausePending(p, 3000)
    expect(remainingAt(paused, 9000)).toBe(7000)
    const resumed = resumePending(paused, 9000)
    expect(remainingAt(resumed, 10_000)).toBe(6000)
    expect(p.resumedAt).toBe(0)
  })

  it("ignores pausing twice or resuming a running timer", () => {
    const p = startPending({ key: "guide:aries", index: 0, title: "Aries guide" }, 0)
    const paused = pausePending(pausePending(p, 2000), 5000)
    expect(remainingAt(paused, 9000)).toBe(8000)
    expect(resumePending(p, 4000)).toBe(p)
  })
})

describe("rows with removed lines in place", () => {
  it("puts the undo line where the item was", () => {
    const p = startPending({ key: "reading:birth-chart", index: 1, title: "Birth chart reading" }, 0)
    expect(mergeRows(["guide:aries", "reading:love"], [p])).toEqual([
      { kind: "item", key: "guide:aries" },
      { kind: "removed", pending: p },
      { kind: "item", key: "reading:love" },
    ])
  })

  it("still shows the line when the bag is empty", () => {
    const p = startPending({ key: "guide:aries", index: 0, title: "Aries guide" }, 0)
    expect(mergeRows([], [p])).toEqual([{ kind: "removed", pending: p }])
  })

  it("keeps several removals in order and never goes past the end", () => {
    const a = startPending({ key: "guide:aries", index: 0, title: "Aries guide" }, 0)
    const b = startPending({ key: "reading:love", index: 5, title: "Love astrology reading" }, 10)
    expect(mergeRows(["reading:tarot"], [a, b]).map((r) => (r.kind === "item" ? r.key : r.pending.key))).toEqual([
      "guide:aries",
      "reading:tarot",
      "reading:love",
    ])
  })
})

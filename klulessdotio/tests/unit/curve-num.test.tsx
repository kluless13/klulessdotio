import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { act, cleanup, render, screen } from "@testing-library/react"

const animateSpy = vi.hoisted(() => vi.fn())
vi.mock("framer-motion", async () => {
  const actual = await vi.importActual<typeof import("framer-motion")>("framer-motion")
  return {
    ...actual,
    useReducedMotion: () => false,
    animate: (from: number, to: number, opts: { onUpdate?: (n: number) => void }) => {
      animateSpy(from, to)
      opts.onUpdate?.(to)
      return { stop: () => {} }
    },
  }
})

import { Num } from "@/components/curve/Num"

type Callback = (entries: { isIntersecting: boolean }[]) => void
let callback: Callback = () => {}

class FakeObserver {
  constructor(cb: Callback) {
    callback = cb
  }
  observe() {}
  disconnect() {}
}

beforeEach(() => {
  animateSpy.mockClear()
  vi.stubGlobal("IntersectionObserver", FakeObserver)
})
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe("Num count-up", () => {
  it("does not animate when already in view at mount", () => {
    render(<Num value={5.05} format="pct" />)
    act(() => callback([{ isIntersecting: true }]))
    expect(screen.getByText("5.05%")).toBeTruthy()
    expect(animateSpy).not.toHaveBeenCalled()
  })

  it("waits at 0 off screen, then counts up once when seen", () => {
    render(<Num value={5.05} format="pct" />)
    act(() => callback([{ isIntersecting: false }]))
    expect(screen.getByText("0.00%")).toBeTruthy()
    expect(animateSpy).not.toHaveBeenCalled()
    act(() => callback([{ isIntersecting: true }]))
    expect(animateSpy).toHaveBeenCalledTimes(1)
    expect(animateSpy).toHaveBeenCalledWith(0, 5.05)
    act(() => callback([{ isIntersecting: true }]))
    expect(animateSpy).toHaveBeenCalledTimes(1)
  })

  it("counts from the old value to the new one when the value changes", () => {
    const { rerender } = render(<Num value={4} format="pct" />)
    act(() => callback([{ isIntersecting: true }]))
    rerender(<Num value={4.5} format="pct" />)
    expect(animateSpy).toHaveBeenCalledWith(4, 4.5)
    expect(screen.getByText("4.50%")).toBeTruthy()
  })

  it("treats a missing IntersectionObserver as in view", () => {
    vi.stubGlobal("IntersectionObserver", undefined)
    render(<Num value={5.05} format="pct" />)
    expect(screen.getByText("5.05%")).toBeTruthy()
    expect(animateSpy).not.toHaveBeenCalled()
  })
})

describe("formatNum settles float noise before rounding", () => {
  it("rounds a noisy half up as the half it stands for", async () => {
    const { formatNum } = await import("@/lib/curve/num")
    expect(formatNum(68.49999999, "bp")).toBe("+69bp")
  })

  it("keeps a noisy whole number whole", async () => {
    const { formatNum } = await import("@/lib/curve/num")
    expect(formatNum(-16.0000001, "bp")).toBe("−16bp")
  })

  it("settles to six decimals", async () => {
    const { settle } = await import("@/lib/curve/num")
    expect(settle(68.4999999999)).toBe(68.5)
    expect(settle(-0.1234564)).toBe(-0.123456)
  })
})

describe("half points round symmetrically, away from zero", () => {
  it("rounds a negative half bp the same distance as a positive one", async () => {
    const { formatNum } = await import("@/lib/curve/num")
    expect(formatNum(68.5, "bp")).toBe("+69bp")
    expect(formatNum(-68.5, "bp")).toBe("−69bp")
    expect(formatNum(-0.5, "bp")).toBe("−1bp")
  })

  it("never shows a negative zero", async () => {
    const { formatNum, roundAway } = await import("@/lib/curve/num")
    expect(formatNum(-0.4, "bp")).toBe("0bp")
    expect(formatNum(-0.004, "pct")).toBe("0.00%")
    expect(Object.is(roundAway(-0.4), 0)).toBe(true)
  })

  it("rounds percent and plain values half away from zero too", async () => {
    const { formatNum, roundTo } = await import("@/lib/curve/num")
    expect(formatNum(3.625, "pct")).toBe("3.63%")
    expect(formatNum(-3.625, "pct")).toBe("-3.63%")
    expect(formatNum(1.005, "plain")).toBe("1.01")
    expect(roundTo(-2.345, 2)).toBe(-2.35)
  })
})

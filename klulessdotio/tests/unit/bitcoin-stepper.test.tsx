import { act, cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { CurveFigure } from "@/components/bitcoin/CurveFigure"
import { ClockFigure } from "@/components/bitcoin/ClockFigure"
import { KeyStepper } from "@/components/bitcoin/KeyStepper"
import { multiplyTrace } from "@/lib/bitcoin/toy-curve"

function mockReducedMotion(reduced: boolean) {
  vi.stubGlobal(
    "matchMedia",
    vi.fn().mockImplementation((query: string) => ({
      matches: reduced,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  )
}

const hopMarkers = (container: HTMLElement) => container.querySelectorAll("[data-hop]")
const liveText = () => screen.getByRole("status").textContent

describe("KeyStepper", () => {
  beforeEach(() => {
    vi.useFakeTimers()
    mockReducedMotion(false)
  })
  afterEach(() => {
    cleanup()
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it("plays k = 29 through 7 hops to (63, 12)", () => {
    const { container } = render(<KeyStepper initialK={29} />)
    expect(hopMarkers(container)).toHaveLength(1)
    fireEvent.click(screen.getByRole("button", { name: "Play" }))
    act(() => vi.advanceTimersByTime(7 * 700))
    expect(hopMarkers(container)).toHaveLength(8)
    expect(liveText()).toContain("29G = (63, 12)")
  })

  it("steps one hop at a time", () => {
    render(<KeyStepper initialK={29} />)
    fireEvent.click(screen.getByRole("button", { name: "Step" }))
    fireEvent.click(screen.getByRole("button", { name: "Step" }))
    expect(liveText()).toContain("3G = (62, 63)")
  })

  it("stops and starts over when k changes mid-play", () => {
    const { container } = render(<KeyStepper initialK={29} />)
    fireEvent.click(screen.getByRole("button", { name: "Play" }))
    act(() => vi.advanceTimersByTime(2 * 700))
    fireEvent.change(screen.getByRole("spinbutton", { name: "Private key k" }), { target: { value: "13" } })
    expect(hopMarkers(container)).toHaveLength(1)
    expect(screen.getByRole("button", { name: "Play" })).toBeTruthy()
    act(() => vi.advanceTimersByTime(5000))
    expect(hopMarkers(container)).toHaveLength(1)
  })

  it("leaves no timer behind when unmounted mid-play", () => {
    const { unmount } = render(<KeyStepper initialK={29} />)
    fireEvent.click(screen.getByRole("button", { name: "Play" }))
    unmount()
    expect(vi.getTimerCount()).toBe(0)
  })

  it("counts hops forward and guesses backwards", () => {
    render(<KeyStepper initialK={29} />)
    expect(screen.getByTestId("hops-forward").textContent).toBe("7")
    expect(screen.getByTestId("guesses-back").textContent).toBe("up to 29")
  })

  it("moves k with the arrow keys and keeps it in 1 to 78", () => {
    render(<KeyStepper initialK={78} />)
    const input = screen.getByRole("spinbutton", { name: "Private key k" }) as HTMLInputElement
    fireEvent.click(screen.getByRole("button", { name: "Increase k" }))
    expect(input.value).toBe("78")
    fireEvent.click(screen.getByRole("button", { name: "Decrease k" }))
    expect(input.value).toBe("77")
    fireEvent.change(input, { target: { value: "500" } })
    expect(input.value).toBe("78")
  })

  it("picks a different random key", () => {
    render(<KeyStepper initialK={29} />)
    fireEvent.click(screen.getByRole("button", { name: "Random key" }))
    const value = Number((screen.getByRole("spinbutton", { name: "Private key k" }) as HTMLInputElement).value)
    expect(value).not.toBe(29)
    expect(value).toBeGreaterThanOrEqual(2)
    expect(value).toBeLessThanOrEqual(78)
  })

  it("stops playing when reduced motion is switched on mid-play", () => {
    let flip: (event: { matches: boolean }) => void = () => undefined
    vi.stubGlobal(
      "matchMedia",
      vi.fn().mockImplementation((query: string) => ({
        matches: false,
        media: query,
        addEventListener: (_type: string, listener: (event: { matches: boolean }) => void) => {
          flip = listener
        },
        removeEventListener: vi.fn(),
      })),
    )
    const { container } = render(<KeyStepper initialK={29} />)
    fireEvent.click(screen.getByRole("button", { name: "Play" }))
    act(() => vi.advanceTimersByTime(700))
    act(() => flip({ matches: true }))
    expect(vi.getTimerCount()).toBe(0)
    expect(screen.queryByRole("button", { name: "Play" })).toBeNull()
    const drawn = hopMarkers(container).length
    act(() => vi.advanceTimersByTime(5000))
    expect(hopMarkers(container)).toHaveLength(drawn)
  })

  it("with reduced motion, drops Play and draws hops without animation", () => {
    mockReducedMotion(true)
    const { container } = render(<KeyStepper initialK={29} />)
    expect(screen.queryByRole("button", { name: "Play" })).toBeNull()
    fireEvent.click(screen.getByRole("button", { name: "Step" }))
    expect(hopMarkers(container)).toHaveLength(2)
    expect(container.querySelector("svg")!.getAttribute("data-motion")).toBe("off")
  })
})

describe("CurveFigure", () => {
  afterEach(cleanup)

  it("draws all 78 points and labels G when there are no hops", () => {
    const { container } = render(<CurveFigure size={440} />)
    expect(container.querySelectorAll("[data-point]")).toHaveLength(78)
    expect(container.textContent).toContain("G = (2, 22)")
    expect(container.innerHTML).not.toMatch(/#[0-9a-fA-F]{3,8}\b/)
  })

  it("labels each shown hop and rings the last one", () => {
    const { container } = render(<CurveFigure size={480} hops={multiplyTrace(29)} shown={8} />)
    expect(container.textContent).toContain("14G")
    expect(container.textContent).toContain("29G = (63, 12)")
  })
})

describe("figure coordinates", () => {
  afterEach(cleanup)

  // Server and browser Math.sin/cos can differ in the last digit; more than 2 decimals breaks hydration.
  const longDecimals = /="-?\d+\.\d{3,}|[ ,]-?\d+\.\d{3,}/

  it("rounds every number the curve figure writes", () => {
    const { container } = render(<CurveFigure size={480} hops={multiplyTrace(29)} shown={8} />)
    expect(container.innerHTML).not.toMatch(longDecimals)
  })

  it("rounds every number the clock writes", () => {
    const { container } = render(<ClockFigure initialA={9} initialB={7} />)
    expect(container.innerHTML).not.toMatch(longDecimals)
  })
})

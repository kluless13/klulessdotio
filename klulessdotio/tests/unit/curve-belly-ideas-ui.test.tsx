import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest"
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react"
import { CurveView } from "@/components/curve/CurveView"
import { fixtureSnapshot, viewProps } from "./curve-fixture"

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }) }))

beforeAll(() => {
  const query = { matches: true, media: "(prefers-reduced-motion)", addEventListener: () => {}, removeEventListener: () => {} }
  vi.stubGlobal("matchMedia", () => query)
})
afterAll(() => vi.unstubAllGlobals())
beforeEach(() => window.history.replaceState(null, "", "/curve"))
afterEach(() => cleanup())

const card = () => screen.getByRole("region", { name: "Rich or cheap vs the ends" })
const pills = () => within(within(card()).getByRole("group", { name: "Trade ideas" })).getAllByRole("button")

describe("trade ideas on the belly card", () => {
  it("offers Today then each example found in the data, newest first", () => {
    render(<CurveView {...viewProps({ seg: "belly" })} />)
    expect(pills().map((b) => b.textContent)).toEqual(["Today", "Rich, Jun 2025", "Rich, May 2025", "Cheap, Sep 2022", "Cheap, Sep 2021"])
  })

  it("selects Today first and says there is no trade while the fly is usual", () => {
    render(<CurveView {...viewProps({ seg: "belly" })} />)
    expect(pills().map((b) => b.getAttribute("aria-pressed"))).toEqual(["true", "false", "false", "false", "false"])
    const c = within(card())
    expect(c.getByText("Nothing stretched: no trade until the fly leaves the usual range.")).toBeTruthy()
    expect(c.getByText("Educational. Ignores carry, roll and position sizing.")).toBeTruthy()
  })

  it("shows the picked case with what it saw, the trade and how it went, and moves the selection", () => {
    render(<CurveView {...viewProps({ seg: "belly" })} />)
    fireEvent.click(screen.getByRole("button", { name: "Cheap, Sep 2022" }))
    expect(pills().map((b) => b.getAttribute("aria-pressed"))).toEqual(["false", "false", "false", "true", "false"])
    const c = within(card())
    expect(c.getByText(/^26 Sep 2022: the fly was \+15bp, the 88th percentile\./)).toBeTruthy()
    expect(c.getByText(/^Buy the 5Y, sell the 2Y and 10Y around it/)).toBeTruthy()
    expect(c.getByText("3 months later the fly was −25bp: moved toward usual by 40bp.")).toBeTruthy()
    expect(c.getByText("The trade would have paid.")).toBeTruthy()
    expect(c.queryByText(/Nothing stretched/)).toBeNull()
  })

  it("hides how it went when there is no later reading", () => {
    const e = { ...fixtureSnapshot.belly.examples[0], after: null }
    const snapshot = { ...fixtureSnapshot, belly: { ...fixtureSnapshot.belly, examples: [e] } }
    render(<CurveView {...viewProps({ seg: "belly" }, snapshot)} />)
    fireEvent.click(screen.getByRole("button", { name: "Rich, Jun 2025" }))
    expect(within(card()).queryByText(/3 months later/)).toBeNull()
  })

  it("marks the example's day on the chart only when it falls inside the chart", () => {
    const day = fixtureSnapshot.history.fly[100][0]
    const e = { ...fixtureSnapshot.belly.examples[0], day, after: null }
    const snapshot = { ...fixtureSnapshot, belly: { ...fixtureSnapshot.belly, examples: [e, { ...e, kind: "cheap" as const, day: "2022-09-26" }] } }
    render(<CurveView {...viewProps({ seg: "belly" }, snapshot)} />)
    expect(card().querySelector(".curve-fly-mark")).toBeNull()
    fireEvent.click(pills()[1])
    expect(card().querySelector(".curve-fly-mark")).not.toBeNull()
    fireEvent.click(pills()[2])
    expect(card().querySelector(".curve-fly-mark")).toBeNull()
  })
})

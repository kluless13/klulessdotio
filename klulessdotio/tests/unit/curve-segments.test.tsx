import { readFileSync } from "node:fs"
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest"
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import { CurveView } from "@/components/curve/CurveView"
import { RULE_ENTER_HIGH, RULE_ENTER_LOW, RULE_LEAVE_HIGH, RULE_LEAVE_LOW } from "@/lib/curve/math"
import { fixtureSnapshot, viewProps } from "./curve-fixture"

const push = vi.hoisted(() => vi.fn())
vi.mock("next/navigation", () => ({ useRouter: () => ({ push, replace: vi.fn(), refresh: vi.fn() }) }))

beforeAll(() => {
  const query = { matches: true, media: "(prefers-reduced-motion)", addEventListener: () => {}, removeEventListener: () => {} }
  vi.stubGlobal("matchMedia", () => query)
})
afterAll(() => vi.unstubAllGlobals())
beforeEach(() => window.history.replaceState(null, "", "/curve"))
afterEach(() => {
  cleanup()
  push.mockReset()
  vi.restoreAllMocks()
})

const tab = (name: RegExp) => screen.getByRole("button", { name })
const strip = () => document.querySelector<HTMLElement>(".curve-strip")!

describe("segment switcher", () => {
  it("shows the three tabs with values and labels", () => {
    render(<CurveView {...viewProps()} />)
    const front = within(tab(/^Front end/))
    expect(front.getByText("+74bp")).toBeTruthy()
    expect(front.getByText("Stretched")).toBeTruthy()
    const belly = within(tab(/^Belly/))
    expect(belly.getByText("−16bp")).toBeTruthy()
    expect(belly.getByText("Usual")).toBeTruthy()
    const long = within(tab(/^Long end/))
    expect(long.getByText("0.89%")).toBeTruthy()
    expect(long.getByText("Stretched")).toBeTruthy()
  })

  it("marks the selected tab with its segment class", () => {
    render(<CurveView {...viewProps()} />)
    expect(tab(/^Front end/).getAttribute("aria-pressed")).toBe("true")
    expect(tab(/^Front end/).className).toContain("curve-tab--front")
    expect(tab(/^Belly/).getAttribute("aria-pressed")).toBe("false")
  })

  it("starts on the segment in the query", () => {
    render(<CurveView {...viewProps({ seg: "long" })} />)
    expect(tab(/^Long end/).getAttribute("aria-pressed")).toBe("true")
    expect(strip().id).toBe("long-signal")
  })

  it("puts the meter marker at the percentile", () => {
    render(<CurveView {...viewProps()} />)
    const marker = tab(/^Front end/).querySelector<HTMLElement>(".curve-meter-marker")!
    expect(marker.style.left).toBe(`${fixtureSnapshot.signals.front!.pct}%`)
  })

  it("draws the band edges at 75, 85, 15 and 25", () => {
    render(<CurveView {...viewProps()} />)
    const edges = [...tab(/^Belly/).querySelectorAll<HTMLElement>(".curve-meter-edge")].map((e) => e.style.left)
    expect(edges).toEqual(["15%", "25%", "75%", "85%"])
  })

  it("exports the threshold constants", () => {
    expect([RULE_ENTER_HIGH, RULE_LEAVE_HIGH, RULE_ENTER_LOW, RULE_LEAVE_LOW]).toEqual([85, 75, 15, 25])
  })

  it("swaps to the belly section and rewrites the url without the router", async () => {
    const replaceState = vi.spyOn(window.history, "replaceState")
    render(<CurveView {...viewProps()} />)
    fireEvent.click(tab(/^Belly/))
    await waitFor(() => expect(strip().id).toBe("belly-signal"))
    expect(strip().textContent).toContain("The 5Y yields 16bp less than the average of the 2Y and 10Y.")
    expect(tab(/^Belly/).getAttribute("aria-pressed")).toBe("true")
    expect(replaceState).toHaveBeenCalled()
    expect(String(replaceState.mock.calls.at(-1)![2])).toContain("seg=belly")
    expect(push).not.toHaveBeenCalled()
  })

  it("shows nothing for a null signal and does not throw", () => {
    const snapshot = { ...fixtureSnapshot, signals: { ...fixtureSnapshot.signals, front: null } }
    render(<CurveView {...viewProps({}, snapshot)} />)
    const front = tab(/^Front end/)
    expect(within(front).getByText("No data")).toBeTruthy()
    expect(front.querySelector(".curve-meter")).toBeNull()
    expect(strip().textContent).toContain("No data")
  })
})

describe("signal strip", () => {
  it("reads the signal and lists the alert", () => {
    render(<CurveView {...viewProps()} />)
    const s = within(strip())
    expect(strip().id).toBe("front-signal")
    expect(s.getByText(/^The 2Y sits 74bp above the Fed's 3.88% midpoint/)).toBeTruthy()
    expect(s.getByText("1 Sep")).toBeTruthy()
    expect(s.getByText("Became stretched at +77bp, 85th percentile")).toBeTruthy()
  })

  it("states the rule from the thresholds", () => {
    render(<CurveView {...viewProps()} />)
    expect(within(strip()).getByText(/Stretched at the 85th percentile or above\. Clears below the 75th\./)).toBeTruthy()
  })

  it("uses the low label in the belly rule", async () => {
    render(<CurveView {...viewProps({ seg: "belly" })} />)
    expect(within(strip()).getByText(/Cheap at the 85th percentile or above\. Clears below the 75th\. Rich at the 15th or below\. Clears above the 25th\./)).toBeTruthy()
  })

  it("shows no alert rows when there are none", () => {
    render(<CurveView {...viewProps({ seg: "belly" })} />)
    expect(strip().querySelector(".curve-alert")).toBeNull()
  })

  it("leaves a share slot", () => {
    render(<CurveView {...viewProps()} />)
    expect(strip().querySelector("[data-slot='share']")).not.toBeNull()
  })
})

describe("keyboard focus", () => {
  // jsdom does not load the stylesheets, so check the rule's source: it must keep the ring and the glow on the selected tab.
  it("keeps the focus ring on the selected tab", () => {
    const css = readFileSync("app/curve/segments.css", "utf8")
    const rule = css.match(/\.curve \.curve-tab\[aria-pressed="true"\]:focus-visible\s*\{([^}]*)\}/)
    expect(rule).not.toBeNull()
    expect(rule![1]).toContain("var(--curve-focus)")
    expect(rule![1]).toContain("var(--seg)")
  })
})

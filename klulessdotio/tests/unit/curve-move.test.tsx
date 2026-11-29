import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest"
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react"
import { CurveView } from "@/components/curve/CurveView"
import { SERIES } from "@/lib/curve/types"
import { fixtureSnapshot, viewProps } from "./curve-fixture"

const push = vi.hoisted(() => vi.fn())
vi.mock("next/navigation", () => ({ useRouter: () => ({ push, replace: vi.fn(), refresh: vi.fn() }) }))

beforeAll(() => {
  const query = { matches: true, media: "(prefers-reduced-motion)", addEventListener: () => {}, removeEventListener: () => {} }
  vi.stubGlobal("matchMedia", () => query)
})
afterAll(() => vi.unstubAllGlobals())
afterEach(() => {
  cleanup()
  push.mockReset()
})

const card = (name: string) => screen.getByRole("region", { name })
const cells = (row: HTMLElement) => within(row).getAllByRole("cell").map((c) => c.textContent)

describe("curve move card", () => {
  it("titles the move and reads the 2s10s", () => {
    render(<CurveView {...viewProps()} />)
    const c = within(card("Curve move"))
    expect(c.getByRole("heading", { name: "A bear flattener" })).toBeTruthy()
    expect(c.getByText(/The 2s10s spread fell 23bp, to \+24bp\./)).toBeTruthy()
  })

  it("lists the spreads now and change", () => {
    render(<CurveView {...viewProps()} />)
    const rows = within(card("Curve move")).getAllByRole("row").slice(1).map(cells)
    expect(rows.find((r) => r[0] === "2s10s")).toEqual(["2s10s", "+24", "−23"])
    expect(rows.find((r) => r[0] === "3m30s")).toEqual(["3m30s", "+90", "−43"])
    expect(rows).toHaveLength(4)
  })

  it("marks only the current move type", () => {
    render(<CurveView {...viewProps()} />)
    const current = card("Curve move").querySelectorAll('[aria-current="true"]')
    expect(current).toHaveLength(1)
    expect(current[0].textContent).toContain("Bear flattener")
    expect(within(card("Curve move")).getAllByRole("listitem")).toHaveLength(6)
  })

  it("lights no tile for a parallel move", () => {
    const snapshot = { ...fixtureSnapshot, move: { ...fixtureSnapshot.move, class: "Parallel fall" } }
    render(<CurveView {...viewProps({}, snapshot)} />)
    expect(card("Curve move").querySelector('[aria-current="true"]')).toBeNull()
    expect(within(card("Curve move")).getByRole("heading", { name: "A parallel fall" })).toBeTruthy()
  })

  it("hides the read line when it is missing", () => {
    const props = viewProps()
    render(<CurveView {...props} copy={{ ...props.copy, moveRead: null }} />)
    const paragraphs = [...card("Curve move").querySelectorAll(".curve-card-head p")]
    expect(paragraphs.every((p) => (p.textContent ?? "").trim() !== "")).toBe(true)
    expect(within(card("Curve move")).queryByText(/The 2s10s spread/)).toBeNull()
  })

  it("draws 11 bars and leaves a share slot", () => {
    render(<CurveView {...viewProps()} />)
    expect(card("Curve move").querySelectorAll(".curve-move-chart path[fill^='var(--curve-']")).toHaveLength(11)
    expect(card("Curve move").querySelector('[data-slot="share"]')).not.toBeNull()
  })
})

describe("compare views", () => {
  const tile = (name: RegExp) => within(card("Compare views")).getByRole("button", { name })
  const nums = (name: RegExp) => [...tile(name).querySelectorAll(".curve-tf-changes .curve-num")].map((n) => n.textContent)

  it("shows the 1W and 5Y changes and classes", () => {
    render(<CurveView {...viewProps()} />)
    expect(tile(/1 week ago/).textContent).toContain("Parallel fall")
    expect(nums(/1 week ago/)).toEqual(["−19", "−22", "−17"])
    expect(nums(/5 years ago/)).toEqual(["+397", "+321", "+328"])
  })

  it("marks the current timeframe", () => {
    render(<CurveView {...viewProps()} />)
    expect(tile(/3 months ago/).getAttribute("aria-current")).toBe("true")
    expect(tile(/1 year ago/).getAttribute("aria-current")).toBeNull()
  })

  it("navigates with vs=1y on a tap", () => {
    render(<CurveView {...viewProps()} />)
    fireEvent.click(tile(/1 year ago/))
    expect(push).toHaveBeenCalledTimes(1)
    expect(String(push.mock.calls[0][0])).toContain("vs=1y")
  })

  it("counts the heading from the tiles shown", () => {
    const props = viewProps()
    render(<CurveView {...props} timeframes={props.timeframes.slice(1)} />)
    expect(within(card("Compare views")).getByRole("heading", { name: "Same day, five timeframes" })).toBeTruthy()
    expect(within(card("Compare views")).getAllByRole("button")).toHaveLength(5)
  })

  it("hides the section when there are no timeframes", () => {
    render(<CurveView {...viewProps()} timeframes={[]} />)
    expect(screen.queryByRole("region", { name: "Compare views" })).toBeNull()
  })
})

describe("method footer", () => {
  it("lists every series, the sources and the freshness", () => {
    render(<CurveView {...viewProps()} />)
    const f = within(screen.getByRole("region", { name: "Method" }))
    expect(f.getAllByRole("listitem")).toHaveLength(SERIES.length)
    expect(f.getByText("Data as of 25 Nov 2026")).toBeTruthy()
    expect(f.getByRole("link", { name: "FRED" })).toBeTruthy()
    expect(f.getByRole("link", { name: "Fed calendar" })).toBeTruthy()
    expect(f.getByText(/ranked against the last 10 years.*85th percentile.*75th.*15th.*25th/)).toBeTruthy()
    expect(f.getByText(/Educational, not trading advice/)).toBeTruthy()
  })

  it("says bills are ranked from the first SOFR point, and drops that once SOFR covers the window", () => {
    const { unmount } = render(<CurveView {...viewProps()} />)
    const f = within(screen.getByRole("region", { name: "Method" }))
    expect(f.getByText(/Bills vs SOFR is ranked since Apr 2018, when SOFR data begins\./)).toBeTruthy()
    unmount()
    render(<CurveView {...viewProps({}, { ...fixtureSnapshot, bills: { ...fixtureSnapshot.bills!, from: "2016-11-28" } })} />)
    expect(within(screen.getByRole("region", { name: "Method" })).queryByText(/Bills vs SOFR is ranked/)).toBeNull()
  })
})

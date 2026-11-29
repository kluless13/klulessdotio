import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest"
import { cleanup, render, screen, within } from "@testing-library/react"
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

const card = (name: string) => screen.getByRole("region", { name })
const cells = (row: HTMLElement) => within(row).getAllByRole("cell").map((c) => c.textContent)
const names = () => [...document.querySelectorAll(".curve-section section[aria-label]")].map((s) => s.getAttribute("aria-label"))

describe("belly section", () => {
  it("shows the signal strip then the rich or cheap card, only on the belly", () => {
    render(<CurveView {...viewProps({ seg: "belly" })} />)
    expect(names()).toEqual(["Belly signal", "Rich or cheap vs the ends"])
  })

  it("is absent on the front end", () => {
    render(<CurveView {...viewProps()} />)
    expect(screen.queryByRole("region", { name: "Rich or cheap vs the ends" })).toBeNull()
  })

  it("works the formula out with live numbers and real symbols", () => {
    render(<CurveView {...viewProps({ seg: "belly" })} />)
    const c = within(card("Rich or cheap vs the ends"))
    expect(c.getByText("2 × 4.65 − 4.61 − 4.85 = −0.16")).toBeTruthy()
    expect(c.getByText("2 × 5Y − 2Y − 10Y")).toBeTruthy()
  })

  it("splits the pull between the front and the long end", () => {
    render(<CurveView {...viewProps({ seg: "belly" })} />)
    const c = within(card("Rich or cheap vs the ends"))
    expect(c.getByText("67%")).toBeTruthy()
    expect(c.getByText("33%")).toBeTruthy()
    expect(c.getByText("Who's pulling it, since 26 Aug")).toBeTruthy()
  })

  it("hides the pull bar when there is no pull", () => {
    const snapshot = { ...fixtureSnapshot, belly: { ...fixtureSnapshot.belly, pull: null } }
    render(<CurveView {...viewProps({ seg: "belly" }, snapshot)} />)
    const c = within(card("Rich or cheap vs the ends"))
    expect(c.queryByText("67%")).toBeNull()
    expect(c.queryByText(/Who's pulling it/)).toBeNull()
  })

  it("draws the fly with its usual range shaded, and notes the trade from the label", () => {
    render(<CurveView {...viewProps({ seg: "belly" })} />)
    const el = card("Rich or cheap vs the ends")
    expect(el.querySelector("svg.curve-fly-chart path[stroke]")).not.toBeNull()
    expect(el.querySelector("svg.curve-fly-chart path[fill-opacity]")).not.toBeNull()
    expect(within(el).getByText(/no trade until the fly leaves the usual range/)).toBeTruthy()
    expect(el.querySelector("[data-slot='share']")).toBeNull()
  })

  it("says what to do when the belly is rich", () => {
    const belly = { ...fixtureSnapshot.signals.belly, label: "Rich" }
    render(<CurveView {...viewProps({ seg: "belly" }, { ...fixtureSnapshot, signals: { ...fixtureSnapshot.signals, belly } })} />)
    expect(within(card("Rich or cheap vs the ends")).getByText(/sell the 5Y, buy the 2Y and 10Y/i)).toBeTruthy()
  })
})

describe("long end section", () => {
  it("shows the signal strip, the 10Y card and the steepener watch", () => {
    render(<CurveView {...viewProps({ seg: "long" })} />)
    expect(names()).toEqual(["Long end signal", "Inside the 10Y", "Steepener watch"])
  })

  it("splits the 10Y into real and breakeven, with the term premium apart", () => {
    render(<CurveView {...viewProps({ seg: "long" })} />)
    const el = card("Inside the 10Y")
    expect(el.querySelector(".curve-split-total")?.textContent).toBe("4.85%")
    expect(el.querySelector(".curve-split-real .curve-split-value")?.textContent).toBe("2.73%")
    expect(el.querySelector(".curve-split-breakeven .curve-split-value")?.textContent).toBe("2.12%")
    expect(el.querySelector(".curve-tp-row .curve-num")?.textContent).toBe("0.89%")
    expect(within(el).getByText("2.11%")).toBeTruthy()
  })

  it("is an explainer, so it has no share slot", () => {
    render(<CurveView {...viewProps({ seg: "long" })} />)
    expect(card("Inside the 10Y").querySelector("[data-slot='share']")).toBeNull()
  })

  it("hides the split when real or breakeven is missing, and the term premium when absent", () => {
    const longEnd = { ...fixtureSnapshot.longEnd, split: null, termPremium: null }
    render(<CurveView {...viewProps({ seg: "long" }, { ...fixtureSnapshot, longEnd })} />)
    const el = card("Inside the 10Y")
    expect(el.querySelector(".curve-split-bar")).toBeNull()
    expect(el.querySelector(".curve-tp-row")).toBeNull()
  })

  it("draws the term premium from the window start, shades the fixed 2024 window and marks Fed moves in it", () => {
    render(<CurveView {...viewProps({ seg: "long" })} />)
    const svg = card("Inside the 10Y").querySelector("svg.curve-tp-chart")!
    expect(svg.querySelector("path[stroke]")).not.toBeNull()
    expect(svg.querySelectorAll("rect.curve-shade")).toHaveLength(1)
    const notes = [...card("Inside the 10Y").querySelectorAll(".curve-visually-hidden li")].map((li) => li.textContent)
    expect(notes).toContain("18 Sep 2024 · Fed −50bp")
    expect(notes).toContain("18 Dec 2024 · Fed −25bp")
    expect(notes.some((n) => n?.includes("2015"))).toBe(false)
  })

  it("drops notes from before the first term premium point, so the chart and the notes list match", () => {
    const early = { ...fixtureSnapshot, compare: "2021-11-24" }
    render(<CurveView {...viewProps({ seg: "long" }, early)} />)
    const notes = [...card("Inside the 10Y").querySelectorAll(".curve-visually-hidden li")].map((li) => li.textContent ?? "")
    expect(fixtureSnapshot.history.tp[0][0] >= "2024-07-01").toBe(true)
    expect(notes).toContain("18 Sep 2024 · Fed −50bp")
    expect(notes.some((n) => /202[123]/.test(n))).toBe(false)
  })

  it("lists now and the fixed 2024 row with their warnings", () => {
    render(<CurveView {...viewProps({ seg: "long" })} />)
    const rows = within(card("Steepener watch")).getAllByRole("row").slice(1)
    expect(rows.map(cells)).toEqual([
      ["Now26 Aug 2026 to 25 Nov 2026", "+25", "+49", "+6", "No warning · bear flattener"],
      ["Teaching example17 Sep 2024 to 14 Jan 2025", "−100", "−59", "+102", "Warning · steepening twist"],
    ])
  })

  it("marks a warning with an icon as well as text, and leaves a share slot", () => {
    render(<CurveView {...viewProps({ seg: "long" })} />)
    const el = card("Steepener watch")
    const rows = within(el).getAllByRole("row").slice(1)
    expect(rows[0].querySelector("svg.curve-warn-icon")).toBeNull()
    expect(rows[1].querySelector("svg.curve-warn-icon")).not.toBeNull()
    expect(el.querySelector("[data-slot='share']")).not.toBeNull()
  })

  it("leaves out the fixed row when it can't be built", () => {
    render(<CurveView {...viewProps({ seg: "long" }, { ...fixtureSnapshot, steepenerRef: null })} />)
    expect(within(card("Steepener watch")).getAllByRole("row")).toHaveLength(2)
  })
})

describe("fix round 1", () => {
  it("places term premium labels in rows with no horizontal overlap", async () => {
    const { tpWindow } = await import("@/lib/curve/long/window")
    const { tpNotes } = await import("@/lib/curve/long/notes")
    const { placeLabels } = await import("@/lib/curve/front/annotations")
    const { movesIn, sliceWindow } = await import("@/lib/curve/front/window")
    const { tpX, PLOT } = await import("@/components/curve/long/TpChart")
    const s = fixtureSnapshot
    const w = tpWindow(s.compare, s.asof)
    const tp = sliceWindow(s.history.tp, w)
    const x = tpX(tp[0][0], tp[tp.length - 1][0])
    const notes = tpNotes(movesIn(s.moves, w), s.asof).map((n) => n.note)
    expect(notes.length).toBeGreaterThan(5)
    const placed = placeLabels(notes.map((n) => ({ x: x(n.day), text: n.text })), PLOT.right)
    const spans = notes.flatMap((n, i) => {
      const p = placed[i]
      if (!p) return []
      const width = n.text.length * 6.4
      const at = p.anchor === "start" ? [x(n.day) + 6, x(n.day) + 6 + width] : [x(n.day) - 6 - width, x(n.day) - 6]
      return [{ row: p.row, at }]
    })
    expect(spans.length).toBeGreaterThan(3)
    spans.forEach((a, i) =>
      spans.slice(i + 1).forEach((b) => {
        if (a.row === b.row) expect(a.at[1] <= b.at[0] || b.at[1] <= a.at[0]).toBe(true)
      }),
    )
  })

  it("keeps the dates in the accessible list while the chart shows short labels", () => {
    render(<CurveView {...viewProps({ seg: "long" })} />)
    const el = card("Inside the 10Y")
    const shown = [...el.querySelectorAll("svg.curve-tp-chart .curve-mark-text")].map((t) => t.textContent)
    expect(shown.length).toBeGreaterThan(0)
    shown.forEach((t) => expect(t).toMatch(/^Fed [+−]\d+bp$/))
  })

  it("shows the steepener trade note only when the live row warns", () => {
    const { unmount } = render(<CurveView {...viewProps({ seg: "long" })} />)
    expect(within(card("Steepener watch")).queryByText(/Trade it: a steepener/)).toBeNull()
    unmount()
    const warn = { ...fixtureSnapshot, steepener: { ...fixtureSnapshot.steepener, warning: true } }
    render(<CurveView {...viewProps({ seg: "long" }, warn)} />)
    expect(within(card("Steepener watch")).getByText(/Trade it: a steepener/)).toBeTruthy()
  })

  it("never writes a negative zero in the formula", async () => {
    const { formulaText } = await import("@/lib/curve/belly/formula")
    expect(formulaText({ ...fixtureSnapshot.belly, y2: 4, y5: 4, y10: 4, fly: -0.1 })).toBe("2 × 4.00 − 4.00 − 4.00 = 0.00")
  })
})

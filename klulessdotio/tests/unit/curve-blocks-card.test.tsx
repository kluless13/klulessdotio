import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest"
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react"
import { BlockDetail } from "@/components/curve/BlockDetail"
import { clampTip, tipPlace } from "@/components/curve/BlocksChart"
import { CurveView } from "@/components/curve/CurveView"
import { parseTenor, tenorLabel } from "@/lib/curve/tenor"
import { viewProps } from "./curve-fixture"

const push = vi.hoisted(() => vi.fn())
vi.mock("next/navigation", () => ({ useRouter: () => ({ push, replace: vi.fn(), refresh: vi.fn() }) }))

// Reduced motion: panels and blocks render in their final state, so the output is deterministic.
beforeAll(() => {
  const query = { matches: true, media: "(prefers-reduced-motion)", addEventListener: () => {}, removeEventListener: () => {} }
  vi.stubGlobal("matchMedia", () => query)
})
afterAll(() => vi.unstubAllGlobals())
beforeEach(() => window.history.replaceState(null, "", "/curve"))
afterEach(() => {
  cleanup()
  push.mockReset()
})

const blockNames = () => [...document.querySelectorAll("[data-block]")].map((el) => el.getAttribute("data-block"))
const chart = () => screen.getByRole("figure", { name: "Blocks chart" })
const detail = () => screen.getByRole("region", { name: "Selected block" })

describe("blocks chart", () => {
  it("draws the five classic blocks with their names and rates", () => {
    render(<CurveView {...viewProps()} />)
    expect(blockNames()).toEqual(["1Y", "1Y1Y", "2Y3Y", "5Y5Y", "10Y20Y"])
    const figure = within(chart())
    for (const label of ["1Y", "1Y1Y", "2Y3Y", "5Y5Y", "10Y20Y", "4.56%", "4.66%", "4.68%", "5.05%", "5.44%"]) {
      expect(figure.getAllByText(label).length).toBeGreaterThan(0)
    }
  })

  it("shows the detail for the block that was clicked", () => {
    render(<CurveView {...viewProps()} />)
    fireEvent.click(screen.getByRole("button", { name: "1Y, 4.56%" }))
    expect(within(detail()).getByRole("heading", { name: "1Y" })).toBeTruthy()
    fireEvent.click(screen.getByRole("button", { name: "5Y5Y, 5.05%" }))
    const panel = within(detail())
    expect(panel.getByRole("heading", { name: "5Y5Y" })).toBeTruthy()
    expect(panel.getAllByText("5.05%").length).toBeGreaterThan(0)
    expect(panel.getByText("Years 5 to 10")).toBeTruthy()
    expect(panel.getByText("The 5-year rate the market locks in today, for a loan that starts in year 5.")).toBeTruthy()
    const chain = within(panel.getByRole("group", { name: "How it chains" }))
    expect(chain.getByText("5Y spot")).toBeTruthy()
    expect(chain.getByText("4.65%")).toBeTruthy()
    expect(chain.getByText("5.05%")).toBeTruthy()
    expect(chain.getByText("= 10Y spot")).toBeTruthy()
    expect(chain.getByText("4.85%")).toBeTruthy()
    expect(panel.getByText("Since 26 Aug")).toBeTruthy()
    expect(panel.getByText("+10bp")).toBeTruthy()
    expect(panel.getByText("Above the 10Y spot")).toBeTruthy()
    expect(panel.getByText("+20bp")).toBeTruthy()
    expect(panel.getByText("1-year percentile")).toBeTruthy()
    expect(panel.getByText("77th")).toBeTruthy()
    expect(screen.getByRole("button", { name: "5Y5Y, 5.05%" }).getAttribute("aria-pressed")).toBe("true")
  })

  it("words the gap to spot from the same rounding as its number, so half a bp below reads Below", () => {
    const spot = (t: number) => (t === 10 ? 4.85 : 4.65)
    const block = { name: "5Y5Y", from: 5, to: 10, rate: 4.845, segment: "long" as const }
    render(<BlockDetail block={block} then={undefined} spot={spot} compareLabel="26 Aug" percentile={null} />)
    const panel = within(detail())
    expect(panel.getByText("Below the 10Y spot")).toBeTruthy()
    expect(panel.getByText("−1bp")).toBeTruthy()
  })

  it("explains a block in a tooltip on hover", () => {
    render(<CurveView {...viewProps()} />)
    fireEvent.mouseEnter(screen.getByRole("button", { name: "10Y20Y, 5.44%" }))
    const tip = screen.getByRole("tooltip")
    expect(tip.textContent).toContain("10Y20Y")
    expect(tip.textContent).toContain("Years 10 to 30. Built from the 10Y at 4.85% and the 30Y at 5.24%.")
    fireEvent.mouseLeave(screen.getByRole("button", { name: "10Y20Y, 5.44%" }))
    expect(screen.queryByRole("tooltip")).toBeNull()
  })

  it("announces only the selected block as pressed, not the hovered or focused one", () => {
    render(<CurveView {...viewProps()} />)
    const first = screen.getByRole("button", { name: "1Y, 4.56%" })
    const chosen = screen.getByRole("button", { name: "5Y5Y, 5.05%" })
    fireEvent.focusIn(first)
    fireEvent.mouseEnter(first)
    expect(first.getAttribute("aria-pressed")).toBe("false")
    expect(chosen.getAttribute("aria-pressed")).toBe("true")
    expect(first.getAttribute("class")).toContain("is-strong")
    fireEvent.click(first)
    expect(first.getAttribute("aria-pressed")).toBe("true")
    expect(chosen.getAttribute("aria-pressed")).toBe("false")
  })

  it("keeps the tooltip inside the card", () => {
    expect(clampTip(10, 600, 100)).toBe(100)
    expect(clampTip(590, 600, 100)).toBe(500)
    expect(clampTip(300, 600, 100)).toBe(300)
    expect(clampTip(50, 150, 100)).toBe(75)
  })

  it("keeps the tooltip inside the part of a scrolled chart that is on screen", () => {
    // A 620px chart scrolled so 200 to 556 shows: the tip stays in that window, and in the chart.
    expect(clampTip(250, 620, 100, { left: 200, right: 556 })).toBe(300)
    expect(clampTip(540, 620, 100, { left: 200, right: 556 })).toBe(456)
    expect(clampTip(600, 620, 100, { left: 480, right: 836 })).toBe(520)
  })

  it("drops the tooltip below a block whose top is too near the top of the chart", () => {
    expect(tipPlace(20)).toBe("below")
    expect(tipPlace(109)).toBe("below")
    expect(tipPlace(110)).toBe("above")
    expect(tipPlace(240)).toBe("above")
  })
})

describe("cuts", () => {
  it("adds a 7Y cut through the picker and removes it with its ×", () => {
    render(<CurveView {...viewProps()} />)
    fireEvent.click(screen.getByRole("button", { name: "+ Add a cut" }))
    const picker = within(screen.getByRole("dialog", { name: "Add a cut" }))
    fireEvent.click(picker.getByRole("button", { name: "7Y" }))
    expect(picker.getByText("Splits 5Y5Y into")).toBeTruthy()
    expect(picker.getByText("5Y2Y 4.97%")).toBeTruthy()
    expect(picker.getByText("7Y3Y 5.11%")).toBeTruthy()
    fireEvent.click(picker.getByRole("button", { name: "Add cut" }))

    expect(blockNames()).toEqual(["1Y", "1Y1Y", "2Y3Y", "5Y2Y", "7Y3Y", "10Y20Y"])
    expect(screen.queryByRole("dialog", { name: "Add a cut" })).toBeNull()
    expect(screen.getByRole("button", { name: "Custom" }).getAttribute("aria-pressed")).toBe("true")
    expect(window.location.search).toBe("?preset=custom&cut=1,2,5,7,10")
    expect(push).not.toHaveBeenCalled()

    fireEvent.click(screen.getByRole("button", { name: "Remove 7Y" }))
    expect(blockNames()).toEqual(["1Y", "1Y1Y", "2Y3Y", "5Y5Y", "10Y20Y"])
    expect(screen.queryByRole("button", { name: "Remove 7Y" })).toBeNull()
    expect(window.location.search).toBe("?preset=custom&cut=1,2,5,10")
  })

  it("focuses the tenor input on open and gives focus back to the toggle on Escape and on Add", () => {
    render(<CurveView {...viewProps()} />)
    const toggle = screen.getByRole("button", { name: "+ Add a cut" })
    expect(toggle.getAttribute("aria-haspopup")).toBe("dialog")
    fireEvent.click(toggle)
    const dialog = screen.getByRole("dialog", { name: "Add a cut" })
    expect(toggle.getAttribute("aria-controls")).toBe(dialog.id)
    const input = within(dialog).getByRole("textbox", { name: "Tenor" })
    expect(document.activeElement).toBe(input)
    fireEvent.keyDown(input, { key: "Escape" })
    expect(screen.queryByRole("dialog", { name: "Add a cut" })).toBeNull()
    expect(document.activeElement).toBe(toggle)

    fireEvent.click(toggle)
    const picker = within(screen.getByRole("dialog", { name: "Add a cut" }))
    fireEvent.click(picker.getByRole("button", { name: "7Y" }))
    fireEvent.click(picker.getByRole("button", { name: "Add cut" }))
    expect(document.activeElement).toBe(toggle)
  })

  it("takes a typed tenor and refuses ones it can't cut at", () => {
    render(<CurveView {...viewProps()} />)
    fireEvent.click(screen.getByRole("button", { name: "+ Add a cut" }))
    const picker = within(screen.getByRole("dialog", { name: "Add a cut" }))
    const input = picker.getByRole("textbox", { name: "Tenor" })
    const add = picker.getByRole("button", { name: "Add cut" }) as HTMLButtonElement

    fireEvent.change(input, { target: { value: "40" } })
    expect(picker.getByText("Pick a tenor from 1M to 29Y.")).toBeTruthy()
    expect(add.disabled).toBe(true)
    fireEvent.change(input, { target: { value: "5" } })
    expect(picker.getByText("5Y is already a cut.")).toBeTruthy()
    expect(add.disabled).toBe(true)
    fireEvent.change(input, { target: { value: "18m" } })
    expect(picker.getByText("Splits 1Y1Y into")).toBeTruthy()
    expect(add.disabled).toBe(false)
    fireEvent.click(add)
    expect(blockNames()).toEqual(["1Y", "1Y6M", "1.5Y6M", "2Y3Y", "5Y5Y", "10Y20Y"])
  })

  it("draws thirty smoothed blocks for Yearly and eleven for Every tenor", () => {
    render(<CurveView {...viewProps()} />)
    fireEvent.click(screen.getByRole("button", { name: "Yearly" }))
    expect(blockNames()).toHaveLength(30)
    expect(blockNames()[15]).toBe("15Y1Y")
    expect(screen.getByText("30 blocks, one per year. Each is the 1-year rate locked in for that year.")).toBeTruthy()
    expect(screen.getByText("Highest · 15Y1Y")).toBeTruthy()
    expect(screen.getByText("5.95%")).toBeTruthy()
    expect(window.location.search).toBe("?preset=yearly")

    fireEvent.click(screen.getByRole("button", { name: "Every tenor" }))
    expect(blockNames()).toEqual(["1M", "1M2M", "3M3M", "6M6M", "1Y1Y", "2Y1Y", "3Y2Y", "5Y2Y", "7Y3Y", "10Y10Y", "20Y10Y"])
    const list = within(screen.getByRole("table", { name: "Every block" }))
    expect(list.getByText("10Y10Y")).toBeTruthy()
    expect(list.getByText("5.71%")).toBeTruthy()
  })

  it("reads cuts and preset from the URL", () => {
    render(<CurveView {...viewProps({ preset: "custom", cut: "1,2,5,7,10" })} />)
    expect(blockNames()).toHaveLength(6)
    expect(screen.getByRole("button", { name: "Remove 7Y" })).toBeTruthy()
  })
})

describe("any forward", () => {
  const card = () => within(screen.getByRole("region", { name: "Any forward" }))

  it("defaults to 2Y3Y and follows the pickers and quick picks", () => {
    render(<CurveView {...viewProps()} />)
    expect(card().getByText("2Y3Y")).toBeTruthy()
    expect(card().getByText("4.68%")).toBeTruthy()

    fireEvent.change(card().getByRole("combobox", { name: "Starting in" }), { target: { value: "5" } })
    fireEvent.change(card().getByRole("combobox", { name: "Lasting" }), { target: { value: "5" } })
    expect(card().getByText("5Y5Y")).toBeTruthy()
    expect(card().getByText("5.05%")).toBeTruthy()

    fireEvent.click(card().getByRole("button", { name: "10Y10Y 5.71" }))
    expect(card().getByText("10Y10Y")).toBeTruthy()
    expect(card().getByText("5.71%")).toBeTruthy()
  })

  it("keeps the forward inside 30 years and ignores unknown picks", () => {
    render(<CurveView {...viewProps()} />)
    fireEvent.change(card().getByRole("combobox", { name: "Lasting" }), { target: { value: "20" } })
    fireEvent.change(card().getByRole("combobox", { name: "Starting in" }), { target: { value: "25" } })
    expect(card().getByText("25Y5Y")).toBeTruthy()
    fireEvent.change(card().getByRole("combobox", { name: "Starting in" }), { target: { value: "banana" } })
    expect(card().getByText("25Y5Y")).toBeTruthy()
  })
})

describe("tenor input", () => {
  it("parses years and months and names them", () => {
    expect(parseTenor("7")).toEqual({ ok: true, years: 7 })
    expect(parseTenor(" 7Y ")).toEqual({ ok: true, years: 7 })
    expect(parseTenor("6m")).toEqual({ ok: true, years: 0.5 })
    expect(parseTenor("1M")).toEqual({ ok: true, years: 1 / 12 })
    expect(parseTenor("30").ok).toBe(false)
    expect(parseTenor("0").ok).toBe(false)
    expect(parseTenor("2.5m").ok).toBe(false)
    expect(parseTenor("abc").ok).toBe(false)
    expect([1 / 12, 0.5, 1, 1.5, 7, 29].map(tenorLabel)).toEqual(["1M", "6M", "1Y", "1.5Y", "7Y", "29Y"])
  })
})

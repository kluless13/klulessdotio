import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest"
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react"
import { CurveView } from "@/components/curve/CurveView"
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

const card = (name: string) => screen.getByRole("region", { name })
const cells = (row: HTMLElement) => within(row).getAllByRole("cell").map((c) => c.textContent)
const lastUrl = (spy: { mock: { calls: unknown[][] } }) => String(spy.mock.calls.at(-1)![2])

describe("front end section", () => {
  it("renders the four cards below the signal strip in order", () => {
    render(<CurveView {...viewProps()} />)
    const section = document.querySelector<HTMLElement>(".curve-section")!
    const names = [...section.querySelectorAll("section[aria-label]")].map((s) => s.getAttribute("aria-label"))
    expect(names).toEqual(["Front end signal", "What the market expects", "2Y vs the Fed", "Bills vs SOFR", "Priced vs delivered"])
  })

  it("only shows on the front end", () => {
    render(<CurveView {...viewProps({ seg: "belly" })} />)
    expect(screen.queryByRole("region", { name: "What the market expects" })).toBeNull()
  })
})

describe("what the market expects", () => {
  it("leads with the moves priced within a year and the meeting chip", () => {
    render(<CurveView {...viewProps()} />)
    const c = within(card("What the market expects"))
    expect(c.getByText("~3 hikes", { selector: ".curve-expect-headline" })).toBeTruthy()
    expect(c.getByText("priced within a year")).toBeTruthy()
    expect(c.getByText("Hike priced for 9 Dec")).toBeTruthy()
  })

  it("opens a how-to-read note with the bill supply caveat and the live Fed midpoint, and Escape closes it", () => {
    render(<CurveView {...viewProps()} />)
    const c = within(card("What the market expects"))
    const trigger = c.getByRole("button", { name: /How to read this/ })
    expect(trigger.getAttribute("aria-expanded")).toBe("false")
    fireEvent.click(trigger)
    const note = c.getByRole("note", { name: "How to read this card" })
    expect(within(note).getByText(/^Near months include bill supply/)).toBeTruthy()
    expect(within(note).getByText(/Fed's midpoint today, 3\.88%/)).toBeTruthy()
    fireEvent.keyDown(document, { key: "Escape" })
    expect(c.queryByRole("note")).toBeNull()
  })

  it("hides the chip when no meeting is published", () => {
    const snapshot = { ...fixtureSnapshot, nextMeeting: null }
    render(<CurveView {...viewProps({}, snapshot)} />)
    expect(within(card("What the market expects")).queryByText(/priced for/)).toBeNull()
  })

  it("compares year 2 a year ago, at the compare date and now", () => {
    render(<CurveView {...viewProps()} />)
    const rows = within(card("What the market expects")).getAllByRole("row").slice(1)
    expect(rows.map(cells)).toEqual([
      ["1 year ago", "−61bp", "~2 cuts"],
      ["26 Aug", "+74bp", "~3 hikes"],
      ["Now", "+79bp", "~3 hikes"],
    ])
  })

  it("hides the year-ago label when year 2 is missing", () => {
    const e = fixtureSnapshot.expectations!
    const yearAgo = { ...e.yearAgo!, path: e.yearAgo!.path.filter((p) => p.key !== "y2") }
    render(<CurveView {...viewProps({}, { ...fixtureSnapshot, expectations: { ...e, yearAgo } })} />)
    expect(within(card("What the market expects")).queryByText(/^1 year ago:/)).toBeNull()
  })

  it("labels the year-ago path from the same word as its table row", () => {
    render(<CurveView {...viewProps()} />)
    const c = within(card("What the market expects"))
    expect(c.getByText("1 year ago: cuts priced")).toBeTruthy()
  })

  it("draws the year-ago path dashed and leaves a share slot", () => {
    render(<CurveView {...viewProps()} />)
    const el = card("What the market expects")
    expect(el.querySelector(".curve-expect-ago path[stroke-dasharray]")).not.toBeNull()
    expect(el.querySelector("[data-slot='share']")).not.toBeNull()
  })
})

describe("2Y vs the Fed", () => {
  it("marks the window's 2Y low and each Fed move for the default YTD range", () => {
    render(<CurveView {...viewProps()} />)
    const c = within(card("2Y vs the Fed"))
    expect(screen.getByRole("button", { name: "YTD range" }).getAttribute("aria-pressed")).toBe("true")
    expect(c.getAllByText("27 Feb · 2Y low 3.38%").length).toBeGreaterThan(0)
    expect(c.getAllByText("16 Sep · Fed +25bp").length).toBeGreaterThan(0)
    expect(c.getByText("Fed target range")).toBeTruthy()
  })

  it("shows the Fed pricing beside the chart, with float noise settled before rounding", () => {
    render(<CurveView {...viewProps()} />)
    const c = within(card("2Y vs the Fed"))
    expect(c.getByText("About 3 more 25bp hikes over the next 2 years.")).toBeTruthy()
    expect(c.getByText("+69bp")).toBeTruthy()
    expect(c.getByText("+79bp")).toBeTruthy()
  })

  it("switches range through the url without the router", () => {
    const replaceState = vi.spyOn(window.history, "replaceState")
    render(<CurveView {...viewProps()} />)
    fireEvent.click(screen.getByRole("button", { name: "3M range" }))
    expect(lastUrl(replaceState)).toContain("fe=3m")
    expect(screen.getByRole("button", { name: "3M range" }).getAttribute("aria-pressed")).toBe("true")
    expect(push).not.toHaveBeenCalled()
  })

  it("opens the custom range with the episodes as pills and moves focus in", () => {
    render(<CurveView {...viewProps()} />)
    const trigger = screen.getByRole("button", { name: "Custom range" })
    expect(trigger.getAttribute("aria-haspopup")).toBe("dialog")
    fireEvent.click(trigger)
    const dialog = screen.getByRole("dialog", { name: "Custom range" })
    expect(trigger.getAttribute("aria-controls")).toBe(dialog.id)
    const pills = within(dialog).getAllByRole("button").filter((b) => b.classList.contains("curve-range-pill"))
    expect(pills.map((p) => p.textContent)).toEqual(fixtureSnapshot.episodes.map((e) => e.label))
    expect(dialog.contains(document.activeElement)).toBe(true)
  })

  it("offers only episodes on or before the as-of day in the 2Y chart", () => {
    const newer = { day: "2027-03-17", label: "First cut, Mar 2027" }
    render(<CurveView {...viewProps({}, { ...fixtureSnapshot, episodes: [newer, ...fixtureSnapshot.episodes] })} />)
    const jump = within(screen.getByRole("group", { name: "Start the chart at a Fed move" }))
    expect(jump.getAllByRole("button").map((b) => b.textContent)).toEqual(fixtureSnapshot.episodes.map((e) => e.label))
    fireEvent.click(screen.getByRole("button", { name: "Custom range" }))
    const dialog = within(screen.getByRole("dialog", { name: "Custom range" }))
    expect(dialog.queryByRole("button", { name: newer.label })).toBeNull()
  })

  it("starts the range at an episode and applies it", () => {
    const replaceState = vi.spyOn(window.history, "replaceState")
    render(<CurveView {...viewProps()} />)
    const trigger = screen.getByRole("button", { name: "Custom range" })
    fireEvent.click(trigger)
    const dialog = screen.getByRole("dialog", { name: "Custom range" })
    fireEvent.click(within(dialog).getByRole("button", { name: "First cut, Sep 2024" }))
    expect((within(dialog).getByLabelText("From") as HTMLInputElement).value).toBe("2024-09-18")
    expect((within(dialog).getByLabelText("To") as HTMLInputElement).value).toBe("2026-11-25")
    fireEvent.click(within(dialog).getByRole("button", { name: "Show range" }))
    expect(lastUrl(replaceState)).toContain("fe=2024-09-18..2026-11-25")
    expect(screen.queryByRole("dialog", { name: "Custom range" })).toBeNull()
    expect(document.activeElement).toBe(trigger)
    expect(trigger.getAttribute("aria-pressed")).toBe("true")
  })

  it("shows one plain error line for a backwards range", () => {
    render(<CurveView {...viewProps()} />)
    fireEvent.click(screen.getByRole("button", { name: "Custom range" }))
    const dialog = screen.getByRole("dialog", { name: "Custom range" })
    fireEvent.change(within(dialog).getByLabelText("From"), { target: { value: "2026-06-01" } })
    fireEvent.change(within(dialog).getByLabelText("To"), { target: { value: "2026-05-01" } })
    fireEvent.click(within(dialog).getByRole("button", { name: "Show range" }))
    expect(within(dialog).getByRole("alert").textContent).toBe("Pick a from date before the to date.")
  })

  it("closes on Escape and hands focus back", () => {
    render(<CurveView {...viewProps()} />)
    const trigger = screen.getByRole("button", { name: "Custom range" })
    fireEvent.click(trigger)
    fireEvent.keyDown(document, { key: "Escape" })
    expect(screen.queryByRole("dialog", { name: "Custom range" })).toBeNull()
    expect(document.activeElement).toBe(trigger)
  })

  it("draws a custom range from the query", () => {
    render(<CurveView {...viewProps({ fe: "2026-08-01..2026-11-25" })} />)
    const c = within(card("2Y vs the Fed"))
    expect(screen.getByRole("button", { name: "Custom range" }).getAttribute("aria-pressed")).toBe("true")
    expect(c.getAllByText("16 Sep · Fed +25bp").length).toBeGreaterThan(0)
    expect(c.queryByText("27 Feb · 2Y low 3.38%")).toBeNull()
  })
})

describe("bills vs SOFR", () => {
  it("lists each bill's spread to SOFR with its percentile", () => {
    render(<CurveView {...viewProps()} />)
    const rows = within(card("Bills vs SOFR")).getAllByRole("row").slice(1)
    expect(rows.map(cells)).toEqual([
      ["1-month", "+32", "97th"],
      ["3-month", "+39", "91st"],
      ["6-month", "+49", "88th"],
      ["1-year", "+61", "88th"],
    ])
  })

  it("shows the policy rates and the read, with a share slot", () => {
    render(<CurveView {...viewProps()} />)
    const el = card("Bills vs SOFR")
    const c = within(el)
    expect(c.getByText("3.95%")).toBeTruthy()
    expect(c.getByText("3.88%")).toBeTruthy()
    expect(c.getByText("3.90%")).toBeTruthy()
    expect(c.getByText(/^The 1M bill yields 32bp above SOFR/)).toBeTruthy()
    expect(el.querySelector(".curve-spread-chart path")).not.toBeNull()
    expect(el.querySelector("[data-slot='share']")).not.toBeNull()
  })

  it("lets each bill tenor be picked, pointing the chart and headline at it", () => {
    render(<CurveView {...viewProps()} />)
    const c = within(card("Bills vs SOFR"))
    const one = c.getByRole("button", { name: "1-month" })
    const three = c.getByRole("button", { name: "3-month" })
    expect(one.getAttribute("aria-pressed")).toBe("true")
    expect(c.getByText("1-month bill minus SOFR, bp")).toBeTruthy()
    fireEvent.click(three)
    expect(three.getAttribute("aria-pressed")).toBe("true")
    expect(one.getAttribute("aria-pressed")).toBe("false")
    expect(c.getByText("3-month bill minus SOFR, bp")).toBeTruthy()
    expect(c.getByText("+39", { selector: ".curve-bills-chart-head .curve-num" })).toBeTruthy()
    fireEvent.click(c.getAllByRole("row")[4])
    expect(c.getByText("1-year bill minus SOFR, bp")).toBeTruthy()
  })

  it("keeps six months of history for every bill tenor", () => {
    const h = fixtureSnapshot.history.billSpreads
    expect(Object.keys(h)).toEqual(["1M", "3M", "6M", "1Y"])
    expect(h["3M"].length).toBeGreaterThan(100)
    expect(h["1M"]).toEqual(fixtureSnapshot.history.billSpread)
  })

  it("hides a policy rate that is missing", () => {
    const snapshot = { ...fixtureSnapshot, bills: { ...fixtureSnapshot.bills!, iorb: null } }
    render(<CurveView {...viewProps({}, snapshot)} />)
    expect(within(card("Bills vs SOFR")).queryByText("IORB")).toBeNull()
  })
})

describe("STIR priced vs delivered", () => {
  it("draws one bar per month and says the last 12 months are not known yet", () => {
    render(<CurveView {...viewProps()} />)
    const el = card("Priced vs delivered")
    expect(el.querySelectorAll(".curve-stir-bars path").length).toBe(fixtureSnapshot.stir!.length)
    expect(within(el).getByText("last 12 months not known yet")).toBeTruthy()
  })

  it("walks through the 2026 oil shock from history", () => {
    render(<CurveView {...viewProps()} />)
    const c = within(card("Priced vs delivered"))
    expect(c.getByText("27 Feb: 2Y 3.38%, Fed 3.63%. Cuts priced.")).toBeTruthy()
    expect(c.getByText(/^2Y \+154bp, about/).textContent).toBe("2Y +154bp, about +$293k. The Fed only moved 25bp.")
    expect(c.getByText("About 3 hikes are priced. If you expect fewer, buying the 2Y is the trade.")).toBeTruthy()
  })

  it("is an explainer, so it has no share slot", () => {
    render(<CurveView {...viewProps()} />)
    expect(card("Priced vs delivered").querySelector("[data-slot='share']")).toBeNull()
  })

  it("fills the side with a read of the bars when the walkthrough's year is not in view", () => {
    const snapshot = { ...fixtureSnapshot, moves: [] }
    render(<CurveView {...viewProps({}, snapshot)} />)
    const c = within(card("Priced vs delivered"))
    expect(c.queryByText(/The trade, oil shock/)).toBeNull()
    expect(c.getByText("How to read it")).toBeTruthy()
    expect(c.getByText("Latest month judged")).toBeTruthy()
    expect(c.getByText("Biggest upside surprise")).toBeTruthy()
  })
})

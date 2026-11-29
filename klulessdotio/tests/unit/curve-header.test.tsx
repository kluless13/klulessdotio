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
})

const day = (label: string) => screen.getByRole("button", { name: label }) as HTMLButtonElement
const openAsOf = () => fireEvent.click(screen.getByRole("button", { name: /^As of/ }))

describe("header", () => {
  it("names the page, the as-of day and the compare day", () => {
    render(<CurveView {...viewProps()} />)
    expect(screen.getByRole("heading", { level: 1, name: "Curve blocks" })).toBeTruthy()
    expect(screen.getByRole("button", { name: /^As of/ }).textContent).toContain("25 Nov 2026")
    expect(screen.getByText("vs 26 Aug 2026 · dashed lines show then")).toBeTruthy()
    expect(screen.getByRole("button", { name: "3M" }).getAttribute("aria-pressed")).toBe("true")
  })

  it("navigates when a timeframe chip is picked, so the server rebuilds the snapshot", () => {
    render(<CurveView {...viewProps()} />)
    fireEvent.click(screen.getByRole("button", { name: "1Y" }))
    expect(push).toHaveBeenCalledWith("/curve?vs=1y", { scroll: false })
  })

  it("keeps the client-only view in the link it navigates to", () => {
    render(<CurveView {...viewProps()} />)
    fireEvent.click(screen.getByRole("button", { name: "Yearly" }))
    fireEvent.click(screen.getByRole("button", { name: "YTD" }))
    expect(push).toHaveBeenCalledWith("/curve?vs=ytd&preset=yearly", { scroll: false })
  })
})

describe("as-of picker", () => {
  it("greys weekends, holidays and days after the latest data", () => {
    render(<CurveView {...viewProps()} />)
    openAsOf()
    expect(screen.getByText("November 2026")).toBeTruthy()
    for (const label of ["21 Nov 2026", "22 Nov 2026", "11 Nov 2026", "26 Nov 2026", "27 Nov 2026", "30 Nov 2026"]) {
      expect(day(label).disabled).toBe(true)
    }
    expect(day("24 Nov 2026").disabled).toBe(false)
    expect(day("25 Nov 2026").getAttribute("aria-pressed")).toBe("true")
    expect((screen.getByRole("button", { name: "Next month" }) as HTMLButtonElement).disabled).toBe(true)
  })

  it("greys a holiday even when later days have data", () => {
    const later = { ...fixtureSnapshot, latest: "2026-11-30", days: [...fixtureSnapshot.days, "2026-11-27", "2026-11-30"] }
    render(<CurveView {...viewProps({}, later)} />)
    openAsOf()
    expect(day("26 Nov 2026").disabled).toBe(true)
    expect(day("27 Nov 2026").disabled).toBe(false)
  })

  it("navigates to a picked day and to a jump-to episode", () => {
    render(<CurveView {...viewProps()} />)
    openAsOf()
    fireEvent.click(day("24 Nov 2026"))
    expect(push).toHaveBeenLastCalledWith("/curve?asof=2026-11-24", { scroll: false })

    openAsOf()
    const jump = within(screen.getByRole("list", { name: "Jump to" }))
    expect(jump.getAllByRole("button").map((b) => b.textContent)).toEqual(
      fixtureSnapshot.episodes.map((e) => expect.stringContaining(e.label)),
    )
    fireEvent.click(jump.getByRole("button", { name: /First cut, Sep 2024/ }))
    expect(push).toHaveBeenLastCalledWith("/curve?asof=2024-09-18", { scroll: false })
  })

  it("steps back a month", () => {
    render(<CurveView {...viewProps()} />)
    openAsOf()
    fireEvent.click(screen.getByRole("button", { name: "Previous month" }))
    expect(screen.getByText("October 2026")).toBeTruthy()
    expect(day("12 Oct 2026").disabled).toBe(true)
    expect(day("13 Oct 2026").disabled).toBe(false)
  })
})

describe("popover focus", () => {
  it("moves focus to the chosen day and back to the as-of button on Escape", () => {
    render(<CurveView {...viewProps()} />)
    const trigger = screen.getByRole("button", { name: /^As of/ })
    expect(trigger.getAttribute("aria-haspopup")).toBe("dialog")
    fireEvent.click(trigger)
    const dialog = screen.getByRole("dialog", { name: "As-of day" })
    expect(trigger.getAttribute("aria-controls")).toBe(dialog.id)
    expect(document.activeElement).toBe(day("25 Nov 2026"))
    fireEvent.keyDown(document.activeElement!, { key: "Escape" })
    expect(screen.queryByRole("dialog")).toBeNull()
    expect(document.activeElement).toBe(trigger)
  })

  it("returns focus to the trigger after a day is picked", () => {
    render(<CurveView {...viewProps()} />)
    const trigger = screen.getByRole("button", { name: /^As of/ })
    fireEvent.click(trigger)
    fireEvent.click(day("24 Nov 2026"))
    expect(document.activeElement).toBe(trigger)
  })

  it("does the same for Pick a date, focusing the compare day", () => {
    render(<CurveView {...viewProps()} />)
    const trigger = screen.getByRole("button", { name: "Pick a date" })
    expect(trigger.getAttribute("aria-haspopup")).toBe("dialog")
    fireEvent.click(trigger)
    expect(document.activeElement).toBe(day("26 Aug 2026"))
    fireEvent.keyDown(document.activeElement!, { key: "Escape" })
    expect(screen.queryByRole("dialog")).toBeNull()
    expect(document.activeElement).toBe(trigger)
  })

  it("falls back to the first day that can be picked", () => {
    render(<CurveView {...viewProps({ vs: "2026-11-21" })} />)
    fireEvent.click(screen.getByRole("button", { name: "Pick a date" }))
    expect(document.activeElement).toBe(day("2 Nov 2026"))
  })
})

describe("pick a compare date", () => {
  it("offers only data days before the as-of day", () => {
    render(<CurveView {...viewProps()} />)
    fireEvent.click(screen.getByRole("button", { name: "Pick a date" }))
    expect(screen.getByText("August 2026")).toBeTruthy()
    expect(day("26 Aug 2026").getAttribute("aria-pressed")).toBe("true")
    const next = screen.getByRole("button", { name: "Next month" }) as HTMLButtonElement
    for (let i = 0; i < 3; i += 1) fireEvent.click(next)
    expect(next.disabled).toBe(true)
    expect(day("24 Nov 2026").disabled).toBe(false)
    expect(day("25 Nov 2026").disabled).toBe(true)
    fireEvent.click(day("2 Nov 2026"))
    expect(push).toHaveBeenCalledWith("/curve?vs=2026-11-02", { scroll: false })
  })
})

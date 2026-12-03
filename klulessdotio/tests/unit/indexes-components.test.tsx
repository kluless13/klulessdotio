import { cleanup, fireEvent, render, screen, within } from "@testing-library/react"
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest"
import { IndexChart } from "@/components/indexes/IndexChart"
import { LeadTiles } from "@/components/indexes/LeadTiles"
import { RangeChips } from "@/components/indexes/RangeChips"
import { Scoreboard } from "@/components/indexes/Scoreboard"
import { SideList } from "@/components/indexes/SideList"
import { Sources } from "@/components/indexes/Sources"
import { StoryCard } from "@/components/indexes/StoryCard"
import { indexBySlug } from "@/lib/indexes/catalogue"
import { fixtureFetch } from "@/lib/indexes/fixtureFetch"
import { FAILED_LINE, loadIndex, loadScoreboard, type IndexView, type ScoreRow } from "@/lib/indexes/load"
import { jumpPills, parseRange, presetsFor } from "@/lib/indexes/range"
import { leadRange, listNotes } from "@/lib/indexes/view"

const replace = vi.fn()
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace, refresh: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
  usePathname: () => "/indexes/rv-shipments",
}))

const fixtures = fixtureFetch("tests/fixtures/indexes")
let rv: IndexView
let rows: ScoreRow[]

beforeAll(async () => {
  const query = { matches: true, media: "(prefers-reduced-motion)", addEventListener: () => {}, removeEventListener: () => {} }
  vi.stubGlobal("matchMedia", () => query)
  rv = (await loadIndex("rv-shipments", fixtures))!
  rows = await loadScoreboard(fixtures)
})
afterAll(() => vi.unstubAllGlobals())
afterEach(cleanup)

const noDashes = (el: HTMLElement) => expect(el.textContent ?? "").not.toMatch(/[–—]/)

describe("SideList", () => {
  it("marks the current row and renders the four headings in order", () => {
    const { container } = render(<SideList current="rv-shipments" notes={listNotes(rows, null)} />)
    expect((screen.getByRole("link", { current: "page" })).textContent).toMatch("RV shipments")
    const headings = [...container.querySelectorAll(".ix-list-heading")].map((h) => h.textContent)
    expect(headings).toEqual(["The yardstick", "Real data, our lead times", "Real data", "Stories and superstitions"])
    expect(screen.getAllByRole("link")).toHaveLength(15)
    noDashes(container)
  })

  it("shows live counts for lead indexes and static notes for the rest", () => {
    render(<SideList current={null} notes={listNotes(rows, { value: "0.00", caption: "", noRecession: false })} />)
    expect((screen.getByRole("link", { name: /RV shipments/ })).textContent).toMatch("5 of 6")
    expect((screen.getByRole("link", { name: /Lipstick/ })).textContent).toMatch("3 of 3")
    expect((screen.getByRole("link", { name: /Dr. Copper/ })).textContent).toMatch("2 of 3")
    expect((screen.getByRole("link", { name: /Stripper/ })).textContent).toMatch("RCI filings")
    expect((screen.getByRole("link", { name: /Super Bowl/ })).textContent).toMatch("39 of 59")
    expect((screen.getByRole("link", { name: /Sahm rule/ })).textContent).toMatch("0.00")
    expect((screen.getByRole("link", { name: /Sahm rule/ })).getAttribute("href")).toBe("/indexes")
  })
})

describe("IndexChart", () => {
  const range = () => parseRange({}, rv.first!, rv.last!)

  it("draws one line per panel and shades recessions in range", () => {
    const { container } = render(<IndexChart panels={rv.panels} recessions={rv.recessions} range={range()} label="RV shipments" />)
    expect(container.querySelectorAll("path.ix-line")).toHaveLength(2)
    const inRange = rv.recessions.filter((r) => r.trough >= range().from && r.start <= range().to)
    expect(container.querySelectorAll("rect.ix-recession")).toHaveLength(inRange.length)
    expect(inRange.length).toBe(2)
    noDashes(container)
  })

  it("shows the failure line in place of a failed panel", () => {
    const panels = [rv.panels[0], { ...rv.panels[1], series: [], failed: true }]
    const { container } = render(<IndexChart panels={panels} recessions={rv.recessions} range={range()} label="RV shipments" />)
    expect(container.querySelectorAll("path.ix-line")).toHaveLength(1)
    expect(screen.getByText(FAILED_LINE)).toBeTruthy()
  })

  it("circles the headline peak when it's inside the range", () => {
    const { container } = render(<IndexChart panels={rv.panels} recessions={rv.recessions} range={range()} label="RV shipments" peak="2022-01" />)
    expect(container.querySelector("circle.ix-peak")).not.toBeNull()
    const old = render(<IndexChart panels={rv.panels} recessions={rv.recessions} range={range()} label="RV shipments" peak="1990-01" />)
    expect(old.container.querySelector("circle.ix-peak")).toBeNull()
  })

  it("puts very different units on their own scales", () => {
    const panels = [rv.panels[0], { ...rv.panels[1], series: rv.panels[1].series.map((p) => ({ ...p, value: p.value * 1e6 })) }]
    const { container } = render(<IndexChart panels={panels} recessions={[]} range={range()} label="test" />)
    expect(container.querySelectorAll(".ix-ticks-b text").length).toBeGreaterThan(1)
  })
})

describe("RangeChips", () => {
  it("hides 20Y for a 15-year series", () => {
    const [first, last] = ["2011-11", "2026-10"]
    render(<RangeChips slug="haircuts" range={parseRange({}, first, last)} presets={presetsFor(first, last)} pills={[]} first={first} last={last} />)
    const chips = screen.getAllByRole("button").map((b) => b.textContent)
    expect(chips).toEqual(["5Y", "10Y", "All", "Custom"])
    expect((screen.getByRole("button", { name: "All" })).getAttribute("aria-pressed")).toBe("true")
  })

  it("switches presets with a replace, keeping the scroll", () => {
    replace.mockClear()
    render(<RangeChips slug="rv-shipments" range={parseRange({}, rv.first!, rv.last!)} presets={presetsFor(rv.first!, rv.last!)} pills={[]} first={rv.first!} last={rv.last!} />)
    fireEvent.click(screen.getByRole("button", { name: "10Y" }))
    expect(replace).toHaveBeenCalledWith("/indexes/rv-shipments?range=10y", { scroll: false })
    fireEvent.click(screen.getByRole("button", { name: "20Y" }))
    expect(replace).toHaveBeenLastCalledWith("/indexes/rv-shipments", { scroll: false })
  })

  it("custom range: rejects a bad pick with one plain line, applies a good one", () => {
    replace.mockClear()
    const pills = jumpPills(rv.recessions, rv.first!, rv.last!)
    render(<RangeChips slug="rv-shipments" range={parseRange({}, rv.first!, rv.last!)} presets={presetsFor(rv.first!, rv.last!)} pills={pills} first={rv.first!} last={rv.last!} />)
    fireEvent.click(screen.getByRole("button", { name: "Custom" }))
    const dialog = screen.getByRole("dialog")
    fireEvent.change(within(dialog).getByLabelText("From"), { target: { value: "2020-01" } })
    fireEvent.change(within(dialog).getByLabelText("To"), { target: { value: "2020-06" } })
    fireEvent.click(within(dialog).getByRole("button", { name: "Show" }))
    expect((within(dialog).getByRole("alert")).textContent).toMatch("at least a year apart")
    expect(replace).not.toHaveBeenCalled()
    fireEvent.click(within(dialog).getByRole("button", { name: "2008" }))
    expect(replace).toHaveBeenCalledWith("/indexes/rv-shipments?range=custom&from=2005-12&to=2011-06", { scroll: false })
  })
})

describe("LeadTiles", () => {
  it("shows RV's months, a no clear peak tile and both summaries", () => {
    const { container } = render(<LeadTiles view={rv} />)
    expect(screen.getByText("18")).toBeTruthy()
    expect(screen.getByText("No clear peak")).toBeTruthy()
    expect(screen.getByText("Travel trailers peaked 6 to 18 months before 5 of the 6 recessions since 1980.")).toBeTruthy()
    expect(container.textContent).toMatch(/Its low came .* recessions since 1980\./)
    expect(screen.getByText(/a false alarm, so far/)).toBeTruthy()
    noDashes(container)
  })

  it("lipstick shows the share sentence instead of tiles", async () => {
    const lipstick = (await loadIndex("lipstick", fixtures))!
    render(<LeadTiles view={lipstick} />)
    expect(screen.getByText("The share rose during 3 of 3 recessions since 1992.")).toBeTruthy()
  })
})

describe("StoryCard and Sources", () => {
  it("renders the four sections and every source as a safe new-tab link", () => {
    const def = indexBySlug("hemline")!
    const { container } = render(
      <>
        <StoryCard def={def} />
        <Sources def={def} />
      </>,
    )
    for (const h of ["What it measures", "Where it came from", "What it got right", "What it got wrong"]) expect(screen.getByText(h)).toBeTruthy()
    const links = screen.getAllByRole("link")
    expect(links).toHaveLength(def.sources.length)
    for (const a of links) {
      expect((a).getAttribute("target")).toBe("_blank")
      expect((a).getAttribute("rel")).toBe("noopener noreferrer")
      expect(a.getAttribute("href")).toMatch(/^https:\/\//)
    }
    noDashes(container)
  })
})

describe("Scoreboard", () => {
  it("renders 7 rows by 6 recession columns", () => {
    const { container } = render(<Scoreboard rows={rows} />)
    const body = container.querySelectorAll("tbody tr")
    expect(body).toHaveLength(7)
    for (const tr of body) expect(tr.querySelectorAll("td.ix-pip-cell")).toHaveLength(6)
    expect((body[0]).textContent).toMatch("6 to 18 mo")
    expect((body[2]).textContent).toMatch("rose in 3 of 3")
    noDashes(container)
  })
})

describe("view helpers", () => {
  it("leadRange reads like the scoreboard", () => {
    expect(leadRange(rv.leads!)).toBe("6 to 18 mo")
    expect(leadRange([])).toBeNull()
  })
})

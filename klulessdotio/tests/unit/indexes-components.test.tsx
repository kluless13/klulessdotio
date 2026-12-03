import { cleanup, fireEvent, render, screen, within } from "@testing-library/react"
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest"
import { IndexChart } from "@/components/indexes/IndexChart"
import { LeadTiles } from "@/components/indexes/LeadTiles"
import { PageHead } from "@/components/indexes/PageHead"
import { RangeChips } from "@/components/indexes/RangeChips"
import { Scoreboard } from "@/components/indexes/Scoreboard"
import { SideList } from "@/components/indexes/SideList"
import { Sources } from "@/components/indexes/Sources"
import { StoryCard } from "@/components/indexes/StoryCard"
import { indexBySlug } from "@/lib/indexes/catalogue"
import { OUR_METHOD, SHARE_METHOD } from "@/lib/indexes/content"
import { isFalseAlarm, monthLabel } from "@/lib/indexes/headline"
import { fixtureFetch } from "@/lib/indexes/fixtureFetch"
import { FAILED_LINE, loadIndex, loadScoreboard, type IndexView, type ScoreRow } from "@/lib/indexes/load"
import { jumpPills, parseRange, presetsFor } from "@/lib/indexes/range"
import { leadRange, listNotes } from "@/lib/indexes/view"

const push = vi.fn()
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push, replace: vi.fn(), refresh: vi.fn() }),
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

  // On phones the list is one swipeable row; an index far down it would otherwise open with its chip off screen.
  it("scrolls the phone chip row so the current index is in view", () => {
    const spies = [
      vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockReturnValue(1200),
      vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(375),
      vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
        const current = this.getAttribute("aria-current") === "page"
        const [left, width] = current ? [900, 100] : [0, 375]
        return { left, width, right: left + width, top: 0, bottom: 0, height: 0, x: left, y: 0, toJSON: () => ({}) } as DOMRect
      }),
    ]
    const set = vi.spyOn(Element.prototype, "scrollLeft", "set")
    render(<SideList current="hemline" notes={{}} />)
    expect(set).toHaveBeenCalledWith(900 - (375 - 100) / 2)
    for (const s of [...spies, set]) s.mockRestore()
  })

  it("leaves the list alone when it doesn't scroll sideways, as on desktop", () => {
    const set = vi.spyOn(Element.prototype, "scrollLeft", "set")
    render(<SideList current="hemline" notes={{}} />)
    expect(set).not.toHaveBeenCalled()
    set.mockRestore()
  })

  // The lead group's heading says "called", but lipstick counts something else: whether its share rose.
  it("says what lipstick's count is, since it sits under 'called'", () => {
    render(<SideList current={null} notes={listNotes(rows, null)} />)
    expect((screen.getByRole("link", { name: /Lipstick/ })).querySelector(".ix-row-note")?.textContent).toBe("rose 3 of 3")
    expect((screen.getByRole("link", { name: /RV shipments/ })).querySelector(".ix-row-note")?.textContent).toBe("5 of 6")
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

  it("breaks the line where months are missing instead of joining across them", () => {
    const series = rv.panels[0].series.filter((p) => p.month < "2015-01" || p.month > "2015-12")
    const panels = [{ ...rv.panels[0], series }]
    const { container } = render(<IndexChart panels={panels} recessions={[]} range={range()} label="RV shipments" />)
    const d = container.querySelector("path.ix-line")!.getAttribute("d") ?? ""
    expect(d.match(/M/g)).toHaveLength(2)
  })

  // The svg is one image to a screen reader, so the circled points have to be in its label.
  it("names the latest reading and the circled month in the chart's label", () => {
    const { container } = render(<IndexChart panels={rv.panels} recessions={rv.recessions} range={range()} label="RV shipments" peak="2022-01" />)
    const label = container.querySelector("svg")!.getAttribute("aria-label") ?? ""
    const last = rv.panels[0].series.at(-1)!.month
    expect(label).toMatch(new RegExp(`latest reading, ${monthLabel(last)}: \\S+`, "i"))
    expect(label).toContain("Jan 2022")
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

  it("switches presets with a push, so Back undoes it, keeping the scroll", () => {
    push.mockClear()
    render(<RangeChips slug="rv-shipments" range={parseRange({}, rv.first!, rv.last!)} presets={presetsFor(rv.first!, rv.last!)} pills={[]} first={rv.first!} last={rv.last!} />)
    fireEvent.click(screen.getByRole("button", { name: "10Y" }))
    expect(push).toHaveBeenCalledWith("/indexes/rv-shipments?range=10y", { scroll: false })
    fireEvent.click(screen.getByRole("button", { name: "20Y" }))
    expect(push).toHaveBeenLastCalledWith("/indexes/rv-shipments", { scroll: false })
  })

  it("opens Custom with the range on screen and the cursor in From", () => {
    const props = { slug: "rv-shipments", presets: presetsFor(rv.first!, rv.last!), pills: [], first: rv.first!, last: rv.last! }
    const { rerender } = render(<RangeChips {...props} range={parseRange({ range: "custom", from: "2005-01", to: "2010-01" }, rv.first!, rv.last!)} />)
    const tenYears = parseRange({ range: "10y" }, rv.first!, rv.last!)
    rerender(<RangeChips {...props} range={tenYears} />)
    fireEvent.click(screen.getByRole("button", { name: "Custom" }))
    const from = within(screen.getByRole("dialog")).getByLabelText("From") as HTMLInputElement
    expect(from.value).toBe(tenYears.from)
    expect((within(screen.getByRole("dialog")).getByLabelText("To") as HTMLInputElement).value).toBe(tenYears.to)
    expect(document.activeElement).toBe(from)
  })

  it("custom range: rejects a bad pick with one plain line, applies a good one", () => {
    push.mockClear()
    const pills = jumpPills(rv.recessions, rv.first!, rv.last!)
    render(<RangeChips slug="rv-shipments" range={parseRange({}, rv.first!, rv.last!)} presets={presetsFor(rv.first!, rv.last!)} pills={pills} first={rv.first!} last={rv.last!} />)
    fireEvent.click(screen.getByRole("button", { name: "Custom" }))
    const dialog = screen.getByRole("dialog")
    fireEvent.change(within(dialog).getByLabelText("From"), { target: { value: "2020-01" } })
    fireEvent.change(within(dialog).getByLabelText("To"), { target: { value: "2020-06" } })
    fireEvent.click(within(dialog).getByRole("button", { name: "Show" }))
    expect((within(dialog).getByRole("alert")).textContent).toMatch("at least a year apart")
    expect(push).not.toHaveBeenCalled()
    fireEvent.click(within(dialog).getByRole("button", { name: "2008" }))
    expect(push).toHaveBeenCalledWith("/indexes/rv-shipments?range=custom&from=2005-12&to=2011-06", { scroll: false })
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

  it("doesn't call a small dip a false alarm", async () => {
    const trucks = (await loadIndex("heavy-trucks", fixtures))!
    expect(trucks.turn?.headline.noRecession).toBe(true)
    expect(trucks.turn!.change).toBeGreaterThan(-20)
    const { container } = render(<LeadTiles view={trucks} />)
    expect(container.textContent).not.toMatch(/false alarm/)
  })

  // "Yet" promises data that's coming; a recession before the series starts never will be.
  it("labels a recession before the data starts 'No data', not 'No data yet'", () => {
    const leads = [{ ...rv.leads![0], months: null, result: "no data" as const }, ...rv.leads!.slice(1)]
    const { container } = render(<LeadTiles view={{ ...rv, leads }} />)
    expect(screen.getByText("No data")).toBeTruthy()
    expect(container.textContent).not.toMatch(/no data yet/i)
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

  it("answers how early it called it on indexes without lead tiles, but not twice on lead pages", () => {
    const hemline = indexBySlug("hemline")!
    const { container, unmount } = render(<StoryCard def={hemline} />)
    expect(screen.getByText("How early it called it")).toBeTruthy()
    expect(container.textContent).toContain(hemline.early)
    unmount()
    render(<StoryCard def={indexBySlug("rv-shipments")!} />)
    expect(screen.queryByText("How early it called it")).toBeNull()
  })

  it("describes the share method for lipstick and the peak method for the others", () => {
    const { container, unmount } = render(<Sources def={indexBySlug("lipstick")!} />)
    expect(container.textContent).toContain(SHARE_METHOD)
    expect(container.textContent).not.toContain(OUR_METHOD)
    unmount()
    const rvSources = render(<Sources def={indexBySlug("rv-shipments")!} />)
    expect(rvSources.container.textContent).toContain(OUR_METHOD)
  })
})

describe("false alarms", () => {
  it("needs a 20% fall from the high with no recession since", () => {
    const turn = (change: number, noRecession: boolean) => ({ headline: { value: "", caption: "", noRecession }, month: "2024-01", change, label: "x" })
    expect(isFalseAlarm(turn(-59, true))).toBe(true)
    expect(isFalseAlarm(turn(-20, true))).toBe(true)
    expect(isFalseAlarm(turn(-7, true))).toBe(false)
    expect(isFalseAlarm(turn(-59, false))).toBe(false)
    expect(isFalseAlarm(null)).toBe(false)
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

  it("gives a newly dated recession its own column", () => {
    const next = { peak: "2029-12", start: "2030-01", trough: "2030-06", label: "2030" }
    const later = rows.map((r) =>
      r.leads ? { ...r, leads: [...r.leads, { recession: next, months: null, result: "no clear peak" as const }] } : r.moves ? { ...r, moves: [...r.moves, { recession: next, result: "rose" as const }] } : r,
    )
    const { container } = render(<Scoreboard rows={later} />)
    expect([...container.querySelectorAll("thead th")].map((th) => th.textContent)).toEqual(["Index", "1980", "1981", "1990", "2001", "2008", "2020", "2030", "How early"])
    for (const tr of container.querySelectorAll("tbody tr")) expect(tr.querySelectorAll("td.ix-pip-cell")).toHaveLength(7)
  })

  it("keys an empty dot as 'no data'", () => {
    const { container } = render(<Scoreboard rows={rows} />)
    const key = container.querySelector(".ix-score-key")!.textContent ?? ""
    expect(key).toContain("no data")
    expect(key).not.toMatch(/no data yet/i)
  })
})

describe("PageHead", () => {
  // The page rebuilds hourly but the data is cached a day, so the build time would overstate how fresh it is.
  it("shows the month of the latest data, not when the page was built", () => {
    const { container } = render(<PageHead latest="2026-10" />)
    expect(container.textContent).toContain("Oct 2026")
    expect(container.textContent).toContain("latest data")
    expect(container.textContent).not.toContain("last refreshed")
  })

  it("leaves the date out when no data loaded", () => {
    const { container } = render(<PageHead latest={null} />)
    expect(container.textContent).not.toContain("latest data")
    expect(container.querySelectorAll(".ix-stats > div")).toHaveLength(2)
  })
})

describe("view helpers", () => {
  it("leadRange reads like the scoreboard", () => {
    expect(leadRange(rv.leads!)).toBe("6 to 18 mo")
    expect(leadRange([])).toBeNull()
  })
})

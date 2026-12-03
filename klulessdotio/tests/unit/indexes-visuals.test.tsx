import { cleanup, fireEvent, render } from "@testing-library/react"
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest"
import { ChampagneBars } from "@/components/indexes/ChampagneBars"
import { ShareButton } from "@/components/indexes/ShareButton"
import { StormList } from "@/components/indexes/StormList"
import { SuperBowlStrip } from "@/components/indexes/SuperBowlStrip"
import { Timeline } from "@/components/indexes/Timeline"
import { TowersChart } from "@/components/indexes/TowersChart"
import { indexBySlug } from "@/lib/indexes/catalogue"
import { CHAMPAGNE, GAMES, STORMS, TOWERS } from "@/lib/indexes/content"
import { fixtureFetch } from "@/lib/indexes/fixtureFetch"
import { loadRecessions } from "@/lib/indexes/load"
import { NBER } from "@/lib/indexes/nber"
import type { Recession } from "@/lib/indexes/recessions"

let recs: Recession[]

beforeAll(async () => {
  const query = { matches: true, media: "(prefers-reduced-motion)", addEventListener: () => {}, removeEventListener: () => {} }
  vi.stubGlobal("matchMedia", () => query)
  recs = await loadRecessions(fixtureFetch("tests/fixtures/indexes"))
})
afterAll(() => vi.unstubAllGlobals())
afterEach(cleanup)

const links = (el: HTMLElement) => Array.from(el.querySelectorAll("a"))
const allHttps = (el: HTMLElement) => {
  expect(links(el).length).toBeGreaterThan(0)
  for (const a of links(el)) {
    expect(a.getAttribute("href")).toMatch(/^https:\/\//)
    expect(a.getAttribute("rel")).toBe("noopener noreferrer")
  }
}
const noDashes = (el: HTMLElement) => expect(el.textContent ?? "").not.toMatch(/[–—]/)

describe("loadRecessions", () => {
  it("reads every NBER recession from USREC", () => {
    expect(recs.length).toBeGreaterThanOrEqual(6)
    expect(recs.some((r) => r.label === "2008")).toBe(true)
  })

  it("asks FRED for the whole history, back to the 1850s, not just since 1970", async () => {
    const urls: string[] = []
    const spy = (async (input: RequestInfo | URL) => {
      urls.push(String(input))
      return new Response("observation_date,USREC\n1857-07-01,1\n1858-12-01,0\n")
    }) as typeof fetch
    const early = await loadRecessions(spy)
    expect(urls[0]).toContain("cosd=1854-12-01")
    expect(early[0].label).toBe("1857")
  })

  it("uses the bundled NBER dates when FRED fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {})
    const failing = (async () => new Response("gone", { status: 404 })) as typeof fetch
    expect(await loadRecessions(failing)).toEqual(NBER)
    vi.restoreAllMocks()
  })
})

describe("SuperBowlStrip", () => {
  it("draws every game and counts hits among the completed years", () => {
    const { container } = render(<SuperBowlStrip games={GAMES} />)
    expect(container.querySelectorAll(".ix-game")).toHaveLength(60)
    expect(container.querySelectorAll(".ix-game-hit:not(.ix-game-provisional)")).toHaveLength(39)
    expect(container.querySelectorAll(".ix-game-provisional")).toHaveLength(1)
    expect(container.textContent).toContain("Right 39 of 59 by Koppett's rule. The market simply rose 44 of 59.")
    noDashes(container)
  })
})

describe("TowersChart", () => {
  it("draws one bar per tower over the recessions, with Jeddah dashed", () => {
    const { container } = render(<TowersChart towers={TOWERS} recessions={recs} />)
    expect(container.querySelectorAll(".ix-tower")).toHaveLength(15)
    const pending = container.querySelectorAll(".ix-tower-pending")
    expect(pending).toHaveLength(1)
    expect(container.textContent).toContain("Jeddah Tower")
    expect(container.querySelectorAll("rect.ix-recession")).toHaveLength(recs.length)
    allHttps(container)
  })
})

describe("Timeline", () => {
  it("shows the hemline record with its label and four sourced events", () => {
    const hemline = indexBySlug("hemline")!
    const { container } = render(<Timeline events={hemline.timeline ?? []} label="No data series exists, so here's the record." />)
    expect(container.textContent).toContain("No data series exists, so here's the record.")
    expect(container.querySelectorAll(".ix-event")).toHaveLength(4)
    allHttps(container)
    noDashes(container)
  })
})

describe("ChampagneBars", () => {
  it("draws one bar per sourced year, with 2020 marked as a change only", () => {
    const { container } = render(<ChampagneBars points={CHAMPAGNE} />)
    expect(container.querySelectorAll(".ix-bottle")).toHaveLength(9)
    expect(container.querySelectorAll(".ix-bottle-empty")).toHaveLength(1)
    expect(container.textContent).toContain("322.6")
    expect(container.textContent).toContain("down 18% on 2019")
    allHttps(container)
  })
})

describe("ShareButton", () => {
  it("opens the share menu with the index's card and page link", () => {
    const { getByRole, getAllByRole } = render(<ShareButton slug="rv-shipments" />)
    fireEvent.click(getByRole("button", { name: "Share" }))
    const items = getAllByRole("menuitem")
    expect(items).toHaveLength(3)
    expect(items[1].getAttribute("href")).toBe("/api/indexes/card?id=rv-shipments")
    expect(items[1].getAttribute("download")).toBe("1tx-rv-shipments-index.png")
    expect(items[2].textContent).toContain("Opens this index with the latest data")
  })
})

describe("StormList", () => {
  it("shows the three levels and every dated storm", () => {
    const { container } = render(<StormList storms={STORMS} />)
    expect(container.querySelectorAll(".ix-storm")).toHaveLength(6)
    for (const level of ["Green", "Yellow", "Red"]) expect(container.textContent).toContain(level)
    allHttps(container)
    noDashes(container)
  })
})

import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest"
import { cleanup, fireEvent, render, waitFor, within } from "@testing-library/react"
import { CurveView } from "@/components/curve/CurveView"
import { parseQuery } from "@/lib/curve/query"
import { cardImagePath, parseSkyTone, shareFileName } from "@/lib/curve/share"
import { currentTone } from "@/lib/curve/shareActions"
import { fixtureSnapshot, viewProps } from "./curve-fixture"

const push = vi.hoisted(() => vi.fn())
vi.mock("next/navigation", () => ({ useRouter: () => ({ push, replace: vi.fn(), refresh: vi.fn() }) }))

const LATEST = fixtureSnapshot.latest
const BLOB_URL = "blob:http://localhost/card"

beforeAll(() => {
  const query = { matches: true, media: "(prefers-reduced-motion)", addEventListener: () => {}, removeEventListener: () => {} }
  vi.stubGlobal("matchMedia", () => query)
})
afterAll(() => vi.unstubAllGlobals())
beforeEach(() => {
  window.history.replaceState(null, "", "/curve")
  Object.defineProperty(URL, "createObjectURL", { value: vi.fn(() => BLOB_URL), configurable: true })
  Object.defineProperty(URL, "revokeObjectURL", { value: vi.fn(), configurable: true })
})
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  document.documentElement.classList.remove("day")
  document.body.replaceChildren()
  Reflect.deleteProperty(navigator, "clipboard")
})

const pngResponse = () => new Response(new Uint8Array([137, 80, 78, 71]), { status: 200, headers: { "Content-Type": "image/png" } })
const card = (anchor: string) => document.getElementById(anchor) as HTMLElement
function openMenu(anchor: string) {
  fireEvent.click(within(card(anchor)).getByRole("button", { name: "Share" }))
  return within(card(anchor)).getByRole("menu")
}
const item = (menu: HTMLElement, name: RegExp) => within(menu).getByRole("menuitem", { name })

/** The page as ToneShell wraps it: a .curve element carrying the live tone, or none before the sky is ready. */
const renderIn = (tone?: "day" | "night", params = {}) =>
  render(
    <div className="curve" data-tone={tone}>
      <CurveView {...viewProps(params)} />
    </div>,
  )

/** A bare element tree for currentTone: html is the markup inside body, and the probe is the element with id="probe". */
function probe(html: string): Element {
  document.body.innerHTML = html
  return document.getElementById("probe") as Element
}

describe("night image urls", () => {
  it("adds tone=night last to the canonical path and leaves day out", () => {
    const state = parseQuery({ vs: "1y" }, LATEST)
    expect(cardImagePath("long", state, "night")).toBe(`/api/curve/card?id=long&asof=${LATEST}&vs=1y&tone=night`)
    expect(cardImagePath("long", state, "day")).toBe(`/api/curve/card?id=long&asof=${LATEST}&vs=1y`)
    expect(cardImagePath("blocks", parseQuery({ preset: "custom", cut: "3", blk: "3Y27Y" }, LATEST), "night")).toBe(
      `/api/curve/card?id=blocks&asof=${LATEST}&preset=custom&cut=3&blk=3Y27Y&tone=night`,
    )
  })

  it("names the night download with a -night suffix and keeps the day name", () => {
    expect(shareFileName("long", LATEST, "night")).toBe(`curve-long-${LATEST}-night.png`)
    expect(shareFileName("long", LATEST, "day")).toBe(`curve-long-${LATEST}.png`)
    expect(shareFileName("long", LATEST)).toBe(`curve-long-${LATEST}.png`)
  })

  it("parses only day and night, and anything else as day", () => {
    expect(parseSkyTone("night")).toBe("night")
    for (const raw of ["day", "dusk", "NIGHT", "", null, undefined, " night"]) expect(parseSkyTone(raw)).toBe("day")
  })
})

describe("currentTone", () => {
  it("reads the nearest data-tone", () => {
    expect(currentTone(probe('<div class="curve" data-tone="night"><button id="probe"></button></div>'))).toBe("night")
    expect(currentTone(probe('<div class="curve" data-tone="day"><button id="probe"></button></div>'))).toBe("day")
    expect(currentTone(probe('<div data-tone="day"><div data-tone="night"><span id="probe"></span></div></div>'))).toBe("night")
  })

  it("falls back to the root's day class inside the curve page before the sky sets a tone", () => {
    const el = () => probe('<div class="curve"><button id="probe"></button></div>')
    expect(currentTone(el())).toBe("night")
    document.documentElement.classList.add("day")
    expect(currentTone(el())).toBe("day")
  })

  it("skips a data-tone that is not day or night", () => {
    document.documentElement.classList.add("day")
    expect(currentTone(probe('<div class="curve" data-tone="dusk"><button id="probe"></button></div>'))).toBe("day")
  })

  it("defaults to day with no element, or outside the curve page", () => {
    expect(currentTone(null)).toBe("day")
    expect(currentTone(undefined)).toBe("day")
    expect(currentTone(probe('<div><button id="probe"></button></div>'))).toBe("day")
  })
})

describe("share menu tone", () => {
  it("copies the night PNG when the page is in its night tone", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(pngResponse())
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {})
    renderIn("night", { seg: "long" })
    fireEvent.click(item(openMenu("long-signal"), /^Copy as image/))
    await waitFor(() => expect(fetchSpy).toHaveBeenCalledWith(`/api/curve/card?id=long&asof=${LATEST}&tone=night`))
  })

  it("offers the night PNG as the download, under its night name", async () => {
    const saved: (string | null)[] = []
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (this: HTMLAnchorElement) {
      saved.push(this.getAttribute("download"))
    })
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(pngResponse())
    renderIn("night")
    const download = item(openMenu("expect"), /^Download PNG/)
    expect(download.getAttribute("href")).toBe(`/api/curve/card?id=expect&asof=${LATEST}&tone=night`)
    expect(download.getAttribute("download")).toBe(`curve-expect-${LATEST}-night.png`)
    fireEvent.click(download)
    await waitFor(() => expect(saved).toEqual([`curve-expect-${LATEST}-night.png`]))
    expect(fetchSpy).toHaveBeenCalledWith(`/api/curve/card?id=expect&asof=${LATEST}&tone=night`)
  })

  it("reads the tone at the click, so a sky that turns while the menu is open is followed", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(pngResponse())
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {})
    const { container } = renderIn("day")
    const menu = openMenu("move")
    ;(container.firstElementChild as HTMLElement).setAttribute("data-tone", "night")
    fireEvent.click(item(menu, /^Copy as image/))
    await waitFor(() => expect(fetchSpy).toHaveBeenCalledWith(`/api/curve/card?id=move&asof=${LATEST}&tone=night`))
  })

  it("uses the root's day class before the sky is ready", async () => {
    document.documentElement.classList.add("day")
    renderIn(undefined)
    expect(item(openMenu("expect"), /^Download PNG/).getAttribute("href")).toBe(`/api/curve/card?id=expect&asof=${LATEST}`)
  })

  it("keeps the copied link free of any tone", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true })
    renderIn("night", { seg: "long" })
    fireEvent.click(item(openMenu("long-signal"), /^Copy link/))
    await waitFor(() => expect(writeText).toHaveBeenCalledWith(`https://1tx.dev/curve?asof=${LATEST}&seg=long#long-signal`))
  })
})

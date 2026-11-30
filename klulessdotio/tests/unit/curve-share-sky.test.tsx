import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest"
import { cleanup, fireEvent, render, waitFor, within } from "@testing-library/react"
import type { ReactNode } from "react"
import { CurveView } from "@/components/curve/CurveView"
import { SkyProvider, type Sky } from "@/components/sky/SkyProvider"
import { parseQuery } from "@/lib/curve/query"
import { cardImagePath, shareFileName } from "@/lib/curve/share"
import { skyView } from "@/lib/sky/model"
import { fixtureSnapshot, viewProps } from "./curve-fixture"

const push = vi.hoisted(() => vi.fn())
vi.mock("next/navigation", () => ({ useRouter: () => ({ push, replace: vi.fn(), refresh: vi.fn() }) }))

// A sky to hand ShareCard directly, standing in for the provider; null lets the real provider (or none) answer.
const fakeSky = vi.hoisted(() => ({ current: null as Sky | null }))
vi.mock("@/components/sky/SkyProvider", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/components/sky/SkyProvider")>()
  return { ...real, useOptionalSky: () => fakeSky.current ?? real.useOptionalSky() }
})

const LATEST = fixtureSnapshot.latest
const BASE = `/api/curve/card?id=expect&asof=${LATEST}`

beforeAll(() => {
  const query = { matches: true, media: "(prefers-reduced-motion)", addEventListener: () => {}, removeEventListener: () => {} }
  vi.stubGlobal("matchMedia", () => query)
})
afterAll(() => vi.unstubAllGlobals())
beforeEach(() => {
  Object.defineProperty(URL, "createObjectURL", { value: vi.fn(() => "blob:http://localhost/card"), configurable: true })
  Object.defineProperty(URL, "revokeObjectURL", { value: vi.fn(), configurable: true })
})
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  fakeSky.current = null
  window.history.replaceState(null, "", "/curve")
  document.documentElement.removeAttribute("style")
  Reflect.deleteProperty(navigator, "clipboard")
})

const pngResponse = () => new Response(new Uint8Array([137, 80, 78, 71]), { status: 200, headers: { "Content-Type": "image/png" } })
const card = (anchor: string) => document.getElementById(anchor) as HTMLElement
function openMenu(anchor: string) {
  fireEvent.click(within(card(anchor)).getByRole("button", { name: "Share" }))
  return within(card(anchor)).getByRole("menu")
}
const item = (menu: HTMLElement, name: RegExp) => within(menu).getByRole("menuitem", { name })
const download = () => item(openMenu("expect"), /^Download PNG/)

/** The page under the sky the ?hour=&weather= preview params ask for, as ToneShell's provider draws it, once that sky is ready. */
async function renderUnder(search: string, children: ReactNode = <CurveView {...viewProps()} />) {
  window.history.replaceState(null, "", `/curve${search}`)
  render(<SkyProvider>{children}</SkyProvider>)
  // The provider writes the ink variables on the root once its sky is ready.
  await waitFor(() => expect(document.documentElement.style.getPropertyValue("--ink")).not.toBe(""))
}

const skyOf = (hour: number, weather: Sky["weather"], ready = true): Sky => ({
  ready,
  hour,
  weather,
  cover: null,
  view: skyView({ hour, weather, date: new Date() }),
  statusLine: "",
})

describe("card urls and names under a sky", () => {
  it("adds the hour and weather last, each only away from noon and clear", () => {
    const state = parseQuery({ vs: "1y" }, LATEST)
    expect(cardImagePath("long", state)).toBe(`/api/curve/card?id=long&asof=${LATEST}&vs=1y`)
    expect(cardImagePath("long", state, { hour: 22, weather: "rain" })).toBe(`/api/curve/card?id=long&asof=${LATEST}&vs=1y&hour=22&weather=rain`)
    expect(cardImagePath("long", state, { hour: 6.25, weather: "clear" })).toBe(`/api/curve/card?id=long&asof=${LATEST}&vs=1y&hour=6.5`)
  })

  it("adds -night to the file name only when the card's sky is not light", () => {
    expect(shareFileName("long", LATEST)).toBe(`curve-long-${LATEST}.png`)
    expect(shareFileName("long", LATEST, { hour: 6.5, weather: "clear" })).toBe(`curve-long-${LATEST}.png`)
    expect(shareFileName("long", LATEST, { hour: 22, weather: "clear" })).toBe(`curve-long-${LATEST}-night.png`)
    expect(shareFileName("long", LATEST, { hour: 12, weather: "storm" })).toBe(`curve-long-${LATEST}-night.png`)
  })
})

describe("share menu sky", () => {
  it("requests the hour and weather the sky context shows", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(pngResponse())
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {})
    await renderUnder("?weather=storm&hour=22")
    const menu = openMenu("expect")
    expect(item(menu, /^Download PNG/).getAttribute("href")).toBe(`${BASE}&hour=22&weather=storm`)
    expect(item(menu, /^Download PNG/).getAttribute("download")).toBe(`curve-expect-${LATEST}-night.png`)
    fireEvent.click(item(menu, /^Copy as image/))
    await waitFor(() => expect(fetchSpy).toHaveBeenCalledWith(`${BASE}&hour=22&weather=storm`))
  })

  it("snaps a preview hour to the half hour and keeps a light sky's day name", async () => {
    await renderUnder("?weather=fog&hour=6.25")
    const link = download()
    expect(link.getAttribute("href")).toBe(`${BASE}&hour=6.5&weather=fog`)
    expect(link.getAttribute("download")).toBe(`curve-expect-${LATEST}.png`)
  })

  it("reads the sky at the click, so a sky that turns while the menu is open is followed", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(pngResponse())
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {})
    fakeSky.current = skyOf(12, "clear")
    const view = render(<CurveView {...viewProps()} />)
    const menu = openMenu("move")
    fakeSky.current = skyOf(21.5, "rain")
    view.rerender(<CurveView {...viewProps()} />)
    fireEvent.click(item(menu, /^Copy as image/))
    await waitFor(() => expect(fetchSpy).toHaveBeenCalledWith(`/api/curve/card?id=move&asof=${LATEST}&hour=21.5&weather=rain`))
  })

  it("falls back to noon and clear until the sky is ready, and with no sky at all", () => {
    fakeSky.current = skyOf(22, "storm", false)
    render(<CurveView {...viewProps()} />)
    expect(download().getAttribute("href")).toBe(BASE)
    cleanup()
    fakeSky.current = null
    render(<CurveView {...viewProps()} />)
    expect(download().getAttribute("href")).toBe(BASE)
  })

  it("keeps the copied link free of any sky", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true })
    await renderUnder("?weather=rain&hour=21", <CurveView {...viewProps({ seg: "long" })} />)
    fireEvent.click(item(openMenu("long-signal"), /^Copy link/))
    await waitFor(() => expect(writeText).toHaveBeenCalledWith(`https://1tx.dev/curve?asof=${LATEST}&seg=long#long-signal`))
  })
})

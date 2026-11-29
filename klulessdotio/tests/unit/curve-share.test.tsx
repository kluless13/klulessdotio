import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest"
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import { CurveView } from "@/components/curve/CurveView"
import { parseQuery, toQuery } from "@/lib/curve/query"
import { cardImagePath, shareFileName, shareLink } from "@/lib/curve/share"
import { fixtureSnapshot, viewProps } from "./curve-fixture"

const push = vi.hoisted(() => vi.fn())
vi.mock("next/navigation", () => ({ useRouter: () => ({ push, replace: vi.fn(), refresh: vi.fn() }) }))

const LATEST = fixtureSnapshot.latest
const IMAGE_LONG = `/api/curve/card?id=long&asof=${LATEST}`

beforeAll(() => {
  const query = { matches: true, media: "(prefers-reduced-motion)", addEventListener: () => {}, removeEventListener: () => {} }
  vi.stubGlobal("matchMedia", () => query)
})
afterAll(() => vi.unstubAllGlobals())
const BLOB_URL = "blob:http://localhost/card"
beforeEach(() => {
  window.history.replaceState(null, "", "/curve")
  Object.defineProperty(URL, "createObjectURL", { value: vi.fn(() => BLOB_URL), configurable: true })
  Object.defineProperty(URL, "revokeObjectURL", { value: vi.fn(), configurable: true })
})
afterEach(() => {
  cleanup()
  push.mockReset()
  vi.restoreAllMocks()
  vi.useRealTimers()
  Reflect.deleteProperty(navigator, "clipboard")
  Reflect.deleteProperty(globalThis, "ClipboardItem")
})

type Clip = { write?: ReturnType<typeof vi.fn>; writeText?: ReturnType<typeof vi.fn> }
const setClipboard = (clip: Clip) => Object.defineProperty(navigator, "clipboard", { value: clip, configurable: true })

class FakeClipboardItem {
  constructor(readonly items: Record<string, Promise<Blob>>) {}
}

const missingResponse = () => new Response(null, { status: 404 })
const pngResponse = () => new Response(new Uint8Array([137, 80, 78, 71]), { status: 200, headers: { "Content-Type": "image/png" } })

const card = (anchor: string) => document.getElementById(anchor) as HTMLElement
const shareButton = (anchor: string) => within(card(anchor)).getByRole("button", { name: "Share" })
function openMenu(anchor: string) {
  fireEvent.click(shareButton(anchor))
  return within(card(anchor)).getByRole("menu")
}
const item = (menu: HTMLElement, name: RegExp) => within(menu).getByRole("menuitem", { name })

describe("share links", () => {
  it("copies a long end link with the segment and the card anchor", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    setClipboard({ writeText })
    render(<CurveView {...viewProps({ seg: "long" })} />)
    fireEvent.click(item(openMenu("long-signal"), /^Copy link/))
    await waitFor(() => expect(writeText).toHaveBeenCalledWith(`https://1tx.dev/curve?asof=${LATEST}&seg=long#long-signal`))
    expect(await within(card("long-signal")).findByRole("status")).toHaveProperty("textContent", "Link copied")
  })

  it("sets seg for belly and long cards even when the view is on another segment, and always pins the as-of day", () => {
    const front = parseQuery({}, LATEST)
    expect(shareLink("belly", front)).toBe(`https://1tx.dev/curve?asof=${LATEST}&seg=belly#belly-signal`)
    expect(shareLink("long", front)).toBe(`https://1tx.dev/curve?asof=${LATEST}&seg=long#long-signal`)
    expect(shareLink("steepener", front)).toBe(`https://1tx.dev/curve?asof=${LATEST}&seg=long#steepener`)
    const belly = parseQuery({ seg: "belly" }, LATEST)
    expect(shareLink("bills", belly)).toBe(`https://1tx.dev/curve?asof=${LATEST}#bills`)
    expect(shareLink("expect", belly)).toBe(`https://1tx.dev/curve?asof=${LATEST}#expect`)
  })

  it("keeps the dates and the view in the link", () => {
    const state = parseQuery({ asof: "2026-11-20", vs: "1y", preset: "custom", cut: "3,7", blk: "3Y4Y" }, LATEST)
    expect(shareLink("blocks", state)).toBe("https://1tx.dev/curve?asof=2026-11-20&vs=1y&preset=custom&cut=3,7&blk=3Y4Y#blocks")
    expect(shareLink("move", state)).toContain("#move")
  })

  it("falls back to a selected read-only field when writeText is missing", () => {
    setClipboard({})
    render(<CurveView {...viewProps()} />)
    fireEvent.click(item(openMenu("bills"), /^Copy link/))
    const field = within(card("bills")).getByRole("textbox", { name: "Link to this card" }) as HTMLInputElement
    expect(field.readOnly).toBe(true)
    expect(field.value).toBe(`https://1tx.dev/curve?asof=${LATEST}#bills`)
    expect(document.activeElement).toBe(field)
  })
})

describe("share images", () => {
  it("builds the image path from the validated dates only, and the file name from the id and day", () => {
    const state = parseQuery({ vs: "1y", preset: "yearly", seg: "long", fe: "10y" }, LATEST)
    expect(cardImagePath("long", state)).toBe(`/api/curve/card?id=long&asof=${LATEST}&vs=1y`)
    expect(cardImagePath("blocks", parseQuery({ preset: "custom", cut: "3", blk: "3Y27Y" }, LATEST))).toBe(
      `/api/curve/card?id=blocks&asof=${LATEST}&preset=custom&cut=3&blk=3Y27Y`,
    )
    expect(shareFileName("long", LATEST)).toBe(`curve-long-${LATEST}.png`)
  })

  it("keeps cuts in a blocks image only for the custom preset, and the preset only on blocks", () => {
    expect(cardImagePath("blocks", parseQuery({ cut: "3,7" }, LATEST))).toBe(`/api/curve/card?id=blocks&asof=${LATEST}`)
    expect(cardImagePath("blocks", parseQuery({ preset: "yearly", cut: "3" }, LATEST))).toBe(`/api/curve/card?id=blocks&asof=${LATEST}&preset=yearly`)
    expect(cardImagePath("move", parseQuery({ preset: "custom", cut: "3" }, LATEST))).toBe(`/api/curve/card?id=move&asof=${LATEST}`)
  })

  it("copies the PNG with a ClipboardItem holding a promise", async () => {
    const write = vi.fn().mockResolvedValue(undefined)
    setClipboard({ write })
    vi.stubGlobal("ClipboardItem", FakeClipboardItem)
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(pngResponse())
    render(<CurveView {...viewProps({ seg: "long" })} />)
    fireEvent.click(item(openMenu("long-signal"), /^Copy as image/))
    await waitFor(() => expect(write).toHaveBeenCalledTimes(1))
    const [items] = write.mock.calls[0] as [FakeClipboardItem[]]
    expect(items[0]).toBeInstanceOf(FakeClipboardItem)
    expect(items[0].items["image/png"]).toBeInstanceOf(Promise)
    expect((await items[0].items["image/png"]).type).toBe("image/png")
    expect(fetchSpy).toHaveBeenCalledWith(IMAGE_LONG)
    expect(await within(card("long-signal")).findByRole("status")).toHaveProperty("textContent", "Image copied")
    vi.stubGlobal("ClipboardItem", undefined)
  })

  it("downloads instead, with no error, when ClipboardItem is missing", async () => {
    setClipboard({ write: vi.fn() })
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(pngResponse())
    const saved: { href: string | null; download: string | null }[] = []
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (this: HTMLAnchorElement) {
      saved.push({ href: this.getAttribute("href"), download: this.getAttribute("download") })
    })
    render(<CurveView {...viewProps({ seg: "long" })} />)
    fireEvent.click(item(openMenu("long-signal"), /^Copy as image/))
    await waitFor(() => expect(click).toHaveBeenCalledTimes(1))
    expect(fetchSpy).toHaveBeenCalledWith(IMAGE_LONG)
    expect(saved).toEqual([{ href: BLOB_URL, download: `curve-long-${LATEST}.png` }])
    expect(screen.queryByRole("alert")).toBeNull()
    expect(await within(card("long-signal")).findByRole("status")).toHaveProperty("textContent", "Downloaded")
  })

  it("saves nothing and says so when the fallback image is not available", async () => {
    setClipboard({ write: vi.fn() })
    vi.spyOn(globalThis, "fetch").mockResolvedValue(missingResponse())
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {})
    render(<CurveView {...viewProps({ seg: "long" })} />)
    fireEvent.click(item(openMenu("long-signal"), /^Copy as image/))
    expect(await within(card("long-signal")).findByText("Image not available")).toBeTruthy()
    expect(click).not.toHaveBeenCalled()
    expect(URL.createObjectURL).not.toHaveBeenCalled()
  })

  it("says the image is not available when the write fails because the PNG did", async () => {
    setClipboard({ write: vi.fn().mockRejectedValue(new Error("denied")) })
    vi.stubGlobal("ClipboardItem", FakeClipboardItem)
    vi.spyOn(globalThis, "fetch").mockResolvedValue(missingResponse())
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {})
    render(<CurveView {...viewProps()} />)
    fireEvent.click(item(openMenu("move"), /^Copy as image/))
    expect(await within(card("move")).findByText("Image not available")).toBeTruthy()
    expect(click).not.toHaveBeenCalled()
    vi.stubGlobal("ClipboardItem", undefined)
  })

  it("downloads instead when the clipboard write rejects", async () => {
    setClipboard({ write: vi.fn().mockRejectedValue(new Error("denied")) })
    vi.stubGlobal("ClipboardItem", FakeClipboardItem)
    vi.spyOn(globalThis, "fetch").mockResolvedValue(pngResponse())
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {})
    render(<CurveView {...viewProps()} />)
    fireEvent.click(item(openMenu("move"), /^Copy as image/))
    await waitFor(() => expect(click).toHaveBeenCalledTimes(1))
    expect(screen.queryByRole("alert")).toBeNull()
    expect(await within(card("move")).findByRole("status")).toHaveProperty("textContent", "Downloaded")
    vi.stubGlobal("ClipboardItem", undefined)
  })

  it("offers the PNG as a download link named for the card and day", () => {
    render(<CurveView {...viewProps()} />)
    const download = item(openMenu("expect"), /^Download PNG/)
    expect(download.tagName).toBe("A")
    expect(download.getAttribute("download")).toBe(`curve-expect-${LATEST}.png`)
    expect(download.getAttribute("href")).toBe(`/api/curve/card?id=expect&asof=${LATEST}`)
  })

  it("downloads through the checked response and closes the menu only after the click", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] })
    vi.spyOn(globalThis, "fetch").mockResolvedValue(pngResponse())
    const saved: (string | null)[] = []
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (this: HTMLAnchorElement) {
      saved.push(this.getAttribute("href"))
    })
    render(<CurveView {...viewProps()} />)
    const download = item(openMenu("expect"), /^Download PNG/)
    const notPrevented = fireEvent.click(download)
    expect(notPrevented).toBe(false)
    expect(download.isConnected).toBe(true)
    expect(within(card("expect")).getByRole("menu")).toBeTruthy()
    await act(async () => {})
    act(() => vi.advanceTimersByTime(0))
    expect(within(card("expect")).queryByRole("menu")).toBeNull()
    expect(saved).toEqual([BLOB_URL])
    expect(within(card("expect")).getByRole("status").textContent).toBe("Downloaded")
  })

  it("saves nothing from Download PNG when the image is not available", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(missingResponse())
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {})
    render(<CurveView {...viewProps()} />)
    fireEvent.click(item(openMenu("bills"), /^Download PNG/))
    expect(await within(card("bills")).findByText("Image not available")).toBeTruthy()
    expect(click).not.toHaveBeenCalled()
    expect(URL.createObjectURL).not.toHaveBeenCalled()
  })
})

describe("share menu", () => {
  it("opens from a labelled trigger, moves focus in and walks the items with the arrow keys", () => {
    render(<CurveView {...viewProps()} />)
    const trigger = shareButton("front-signal")
    expect(trigger.getAttribute("aria-haspopup")).toBe("menu")
    expect(trigger.getAttribute("aria-expanded")).toBe("false")
    const menu = openMenu("front-signal")
    expect(trigger.getAttribute("aria-expanded")).toBe("true")
    const items = within(menu).getAllByRole("menuitem")
    expect(items.map((i) => i.textContent)).toEqual([
      expect.stringContaining("Copy as image"),
      expect.stringContaining("Download PNG"),
      expect.stringContaining("Copy link"),
    ])
    expect(document.activeElement).toBe(items[0])
    fireEvent.keyDown(menu, { key: "ArrowDown" })
    expect(document.activeElement).toBe(items[1])
    fireEvent.keyDown(menu, { key: "ArrowUp" })
    fireEvent.keyDown(menu, { key: "ArrowUp" })
    expect(document.activeElement).toBe(items[2])
    fireEvent.keyDown(menu, { key: "Home" })
    expect(document.activeElement).toBe(items[0])
  })

  it("closes on Escape and hands focus back to the trigger", async () => {
    render(<CurveView {...viewProps()} />)
    openMenu("front-signal")
    fireEvent.keyDown(document.activeElement!, { key: "Escape" })
    await waitFor(() => expect(within(card("front-signal")).queryByRole("menu")).toBeNull())
    expect(document.activeElement).toBe(shareButton("front-signal"))
  })

  it("closes on a click outside", async () => {
    render(<CurveView {...viewProps()} />)
    openMenu("bills")
    fireEvent.mouseDown(document.body)
    await waitFor(() => expect(within(card("bills")).queryByRole("menu")).toBeNull())
  })

  it("hides the toast after about two seconds", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] })
    setClipboard({ writeText: vi.fn().mockResolvedValue(undefined) })
    render(<CurveView {...viewProps()} />)
    fireEvent.click(item(openMenu("move"), /^Copy link/))
    await act(async () => {})
    const status = within(card("move")).getByRole("status")
    expect(status.textContent).toBe("Link copied")
    expect(status.getAttribute("aria-live")).toBe("polite")
    act(() => vi.advanceTimersByTime(2100))
    expect(status.textContent).toBe("")
  })
})

describe("which cards share", () => {
  const shareCount = () => screen.getAllByRole("button", { name: "Share" }).length

  it("shows no menu on a card whose headline is missing, as the route would 404", () => {
    const signals = { ...fixtureSnapshot.signals, front: null, bills: null }
    const snapshot = { ...fixtureSnapshot, signals, expectations: null }
    render(<CurveView {...viewProps({}, snapshot)} />)
    expect(within(card("front-signal")).queryByRole("button", { name: "Share" })).toBeNull()
    expect(document.getElementById("expect")).toBeNull()
    expect(within(card("bills")).queryByRole("button", { name: "Share" })).toBeNull()
    expect(shareButton("move")).toBeTruthy()
    expect(shareCount()).toBe(2)
  })

  it("shows no menu on the long end strip when its signal is missing", () => {
    const snapshot = { ...fixtureSnapshot, signals: { ...fixtureSnapshot.signals, long: null } }
    render(<CurveView {...viewProps({ seg: "long" }, snapshot)} />)
    expect(within(card("long-signal")).queryByRole("button", { name: "Share" })).toBeNull()
    expect(shareButton("steepener")).toBeTruthy()
  })

  it("puts a menu on the front end signals and none on the 2Y chart or the STIR walkthrough", () => {
    render(<CurveView {...viewProps()} />)
    for (const anchor of ["blocks", "front-signal", "expect", "bills", "move"]) expect(shareButton(anchor)).toBeTruthy()
    expect(shareCount()).toBe(5)
    for (const name of ["Priced vs delivered", "2Y vs the Fed"]) {
      expect(within(screen.getByRole("region", { name })).queryByRole("button", { name: "Share" })).toBeNull()
    }
    expect(document.getElementById("front")).not.toBeNull()
  })

  it("leaves the belly's rich-or-cheap card without a menu", () => {
    render(<CurveView {...viewProps({ seg: "belly" })} />)
    for (const anchor of ["blocks", "belly-signal", "move"]) expect(shareButton(anchor)).toBeTruthy()
    expect(shareCount()).toBe(3)
    expect(document.getElementById("belly")).not.toBeNull()
  })

  it("leaves inside the 10Y and the method notes without a menu", () => {
    render(<CurveView {...viewProps({ seg: "long" })} />)
    for (const anchor of ["blocks", "long-signal", "steepener", "move"]) expect(shareButton(anchor)).toBeTruthy()
    expect(shareCount()).toBe(4)
    expect(within(screen.getByRole("region", { name: "Inside the 10Y" })).queryByRole("button", { name: "Share" })).toBeNull()
    expect(document.getElementById("long")).not.toBeNull()
  })
})

describe("selected block in the url", () => {
  it("reads blk and writes it back only when it is not the default", () => {
    const q = parseQuery({ blk: "2Y3Y" }, LATEST)
    expect(q.blk).toBe("2Y3Y")
    expect(toQuery(q, LATEST)).toBe("blk=2Y3Y")
    expect(parseQuery({ blk: toQuery(q, LATEST).slice(4) }, LATEST).blk).toBe("2Y3Y")
    expect(parseQuery({ blk: "5Y5Y" }, LATEST).blk).toBeUndefined()
    expect(toQuery({ ...q, blk: "5Y5Y" }, LATEST)).toBe("")
  })

  it("drops a blk that is not a block name", () => {
    for (const bad of ["../etc", "5Y5Y5Y", "<b>", "Y", "5y5y", "123Y", ""]) expect(parseQuery({ blk: bad }, LATEST).blk).toBeUndefined()
    for (const good of ["1Y", "6M", "1M2M", "1.5Y3.5Y", "10Y20Y"]) expect(parseQuery({ blk: good }, LATEST).blk).toBe(good)
  })

  it("opens on the block in the query and writes a new pick through replaceState", () => {
    const replaceState = vi.spyOn(window.history, "replaceState")
    render(<CurveView {...viewProps({ blk: "2Y3Y" })} />)
    const detail = within(screen.getByRole("region", { name: "Selected block" }))
    expect(detail.getByRole("heading", { name: "2Y3Y" })).toBeTruthy()
    fireEvent.click(screen.getByRole("button", { name: "1Y, 4.56%" }))
    expect(String(replaceState.mock.calls.at(-1)![2])).toContain("blk=1Y")
    expect(push).not.toHaveBeenCalled()
  })

  it("copies a blocks link that reopens the same block", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    setClipboard({ writeText })
    render(<CurveView {...viewProps()} />)
    fireEvent.click(screen.getByRole("button", { name: "2Y3Y, 4.68%" }))
    fireEvent.click(item(openMenu("blocks"), /^Copy link/))
    await waitFor(() => expect(writeText).toHaveBeenCalledWith(`https://1tx.dev/curve?asof=${LATEST}&blk=2Y3Y#blocks`))
  })
})

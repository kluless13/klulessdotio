import { describe, expect, it } from "vitest"
import { presenceFor } from "@/components/amy/motion/usePresence"
import { transitionFor } from "@/components/amy/motion/transition-target"

const click = { button: 0, modified: false, defaultPrevented: false, target: null, download: false }
const at = (path: string) => new URL(path, "http://localhost:3021")

describe("transitionFor", () => {
  it("grows a card into a guide or reading page", () => {
    expect(transitionFor(click, at("/amy/guides"), at("/amy/guides/leo"))).toBe("grow")
    expect(transitionFor(click, at("/amy"), at("/amy/readings/birth-chart"))).toBe("grow")
  })

  it("crossfades between other Amy pages", () => {
    expect(transitionFor(click, at("/amy/guides/leo"), at("/amy/about"))).toBe("fade")
    expect(transitionFor(click, at("/amy/readings"), at("/amy"))).toBe("fade")
  })

  it("leaves everything else to the browser", () => {
    expect(transitionFor(click, at("/amy"), at("/"))).toBe("none")
    expect(transitionFor(click, at("/amy"), at("/amyx"))).toBe("none")
    expect(transitionFor(click, at("/amy"), new URL("https://instagram.com/"))).toBe("none")
    expect(transitionFor(click, at("/amy/about"), at("/amy/about#story"))).toBe("none")
    expect(transitionFor({ ...click, modified: true }, at("/amy"), at("/amy/about"))).toBe("none")
    expect(transitionFor({ ...click, button: 1 }, at("/amy"), at("/amy/about"))).toBe("none")
    expect(transitionFor({ ...click, target: "_blank" }, at("/amy"), at("/amy/about"))).toBe("none")
    expect(transitionFor({ ...click, defaultPrevented: true }, at("/amy"), at("/amy/about"))).toBe("none")
  })
})

describe("presenceFor", () => {
  it("shows at once when opened", () => {
    expect(presenceFor(true, false)).toEqual({ mounted: true, closing: false })
  })

  it("stays mounted and closing until the exit ends", () => {
    expect(presenceFor(false, true)).toEqual({ mounted: true, closing: true })
    expect(presenceFor(false, false)).toEqual({ mounted: false, closing: false })
  })
})

describe("usesSiteChrome", () => {
  it("keeps the shared sky and header on every page but checkout and thank-you", async () => {
    const { usesSiteChrome } = await import("@/components/amy/SiteChrome")
    expect(usesSiteChrome("/amy")).toBe(true)
    expect(usesSiteChrome("/amy/guides/leo")).toBe(true)
    expect(usesSiteChrome("/amy/checkout")).toBe(false)
    expect(usesSiteChrome("/amy/thank-you")).toBe(false)
    expect(usesSiteChrome(null)).toBe(true)
  })
})

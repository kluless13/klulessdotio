import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { act, cleanup, render } from "@testing-library/react"
import { Greeting } from "@/components/Greeting"
import { SkyCanvas } from "@/components/sky/SkyCanvas"
import { SkyProvider } from "@/components/sky/SkyProvider"
import { GREETINGS } from "@/lib/content"
import { watchReducedMotion } from "@/lib/reduced-motion"

type Listener = (event: { matches: boolean }) => void

/** A stand-in for the browser's reduce-motion setting that the test can flip mid-visit. */
function motionSetting(initial: boolean, { legacy = false } = {}) {
  let matches = initial
  const listeners = new Set<Listener>()
  const add = (a: unknown, b?: unknown) => listeners.add((typeof a === "function" ? a : b) as Listener)
  const remove = (a: unknown, b?: unknown) => listeners.delete((typeof a === "function" ? a : b) as Listener)
  const query = {
    get matches() {
      return matches
    },
    media: "(prefers-reduced-motion: reduce)",
    addListener: add,
    removeListener: remove,
    ...(legacy ? {} : { addEventListener: add, removeEventListener: remove }),
  }
  vi.stubGlobal("matchMedia", () => query)
  return {
    set(next: boolean) {
      matches = next
      act(() => listeners.forEach((listener) => listener({ matches: next })))
    },
    listening: () => listeners.size,
  }
}

const shown = (container: HTMLElement) => container.querySelector("h1 span") as HTMLSpanElement

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe("watchReducedMotion", () => {
  it("reports the current setting, then each change, until it is stopped", () => {
    const setting = motionSetting(false)
    const seen: boolean[] = []
    const stop = watchReducedMotion((reduced) => seen.push(reduced))
    setting.set(true)
    stop()
    setting.set(false)
    expect(seen).toEqual([false, true])
    expect(setting.listening()).toBe(0)
  })

  it("works with browsers that only have the older listener methods", () => {
    const setting = motionSetting(true, { legacy: true })
    const seen: boolean[] = []
    const stop = watchReducedMotion((reduced) => seen.push(reduced))
    setting.set(false)
    stop()
    expect(seen).toEqual([true, false])
    expect(setting.listening()).toBe(0)
  })
})

describe("Greeting", () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  it("stops rotating as soon as the visitor turns on reduce motion", () => {
    const setting = motionSetting(false)
    const { container } = render(<Greeting />)
    act(() => vi.advanceTimersByTime(5600))
    expect(shown(container).textContent).toBe(GREETINGS[1].text)

    setting.set(true)
    act(() => vi.advanceTimersByTime(20000))
    expect(shown(container).style.opacity).toBe("1")
    expect(shown(container).textContent).toBe(GREETINGS[1].text)
  })

  it("starts rotating when the visitor turns reduce motion off", () => {
    const setting = motionSetting(true)
    const { container } = render(<Greeting />)
    act(() => vi.advanceTimersByTime(20000))
    expect(shown(container).textContent).toBe(GREETINGS[0].text)

    setting.set(false)
    act(() => vi.advanceTimersByTime(5600))
    expect(shown(container).textContent).toBe(GREETINGS[1].text)
  })

  it("stops listening when it goes away", () => {
    const setting = motionSetting(false)
    const { unmount } = render(<Greeting />)
    unmount()
    expect(setting.listening()).toBe(0)
  })
})

describe("SkyCanvas", () => {
  function fakeWebGL() {
    const calls: string[] = []
    const gl = new Proxy({} as Record<string, unknown>, {
      get: (_target, name) => (...args: unknown[]) => {
        calls.push(String(name))
        return name === "getUniformLocation" ? args[1] : {}
      },
    })
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(() => gl as never)
    return { draws: () => calls.filter((name) => name === "drawArrays").length }
  }

  function frames() {
    const requested = vi.spyOn(window, "requestAnimationFrame").mockImplementation(() => 1)
    const cancelled = vi.spyOn(window, "cancelAnimationFrame").mockImplementation(() => undefined)
    return { requested, cancelled }
  }

  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn(() => new Promise(() => undefined)))
  })

  const renderSky = () =>
    render(
      <SkyProvider>
        <SkyCanvas />
      </SkyProvider>,
    )

  it("stops the animation and draws one still frame when reduce motion is turned on mid-visit", () => {
    const setting = motionSetting(false)
    const gl = fakeWebGL()
    const { requested, cancelled } = frames()
    renderSky()
    expect(requested).toHaveBeenCalled()

    requested.mockClear()
    cancelled.mockClear()
    const before = gl.draws()
    setting.set(true)
    expect(cancelled).toHaveBeenCalled()
    expect(requested).not.toHaveBeenCalled()
    expect(gl.draws()).toBeGreaterThan(before)
  })

  it("starts animating again when reduce motion is turned off", () => {
    const setting = motionSetting(true)
    fakeWebGL()
    const { requested } = frames()
    renderSky()
    expect(requested).not.toHaveBeenCalled()

    setting.set(false)
    expect(requested).toHaveBeenCalled()
  })

  it("stops listening when it goes away", () => {
    const setting = motionSetting(false)
    fakeWebGL()
    frames()
    const { unmount } = renderSky()
    unmount()
    expect(setting.listening()).toBe(0)
  })
})

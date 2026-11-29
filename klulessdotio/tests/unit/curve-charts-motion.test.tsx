import { MotionGlobalConfig } from "framer-motion"
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest"
import { cleanup, render, screen, waitFor } from "@testing-library/react"
import { Num } from "@/components/curve/Num"
import { Bars } from "@/components/curve/charts/Bars"
import { LinePath } from "@/components/curve/charts/LinePath"

// Full motion, with animations jumping to their end so jsdom can settle.
beforeAll(() => {
  MotionGlobalConfig.skipAnimations = true
  const query = { matches: false, media: "(prefers-reduced-motion)", addEventListener: () => {}, removeEventListener: () => {} }
  vi.stubGlobal("matchMedia", () => query)
})
afterAll(() => {
  MotionGlobalConfig.skipAnimations = false
  vi.unstubAllGlobals()
})
afterEach(cleanup)

describe("curve charts with motion", () => {
  it("counts a number up to its value", async () => {
    render(<Num value={5.05} format="pct" />)
    await waitFor(() => expect(screen.getByText("5.05%")).toBeTruthy())
  })

  it("draws a solid line with a path length", () => {
    const { container } = render(
      <svg>
        <LinePath d="M0,0L9,9" color="#000" />
      </svg>,
    )
    expect(container.querySelector("path")!.getAttribute("pathLength")).toBe("1")
  })

  it("renders every bar", () => {
    const { container } = render(
      <svg>
        <Bars bars={[{ key: "a", x: 0, y: 0, height: 10 }, { key: "b", x: 10, y: 0, height: 10 }]} slot={10} color="#000" />
      </svg>,
    )
    expect(container.querySelectorAll("path")).toHaveLength(2)
  })
})

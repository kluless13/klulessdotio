import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest"
import { cleanup, render, screen } from "@testing-library/react"
import { Num } from "@/components/curve/Num"
import { Axis } from "@/components/curve/charts/Axis"
import { Band } from "@/components/curve/charts/Band"
import { Bars } from "@/components/curve/charts/Bars"
import { LinePath } from "@/components/curve/charts/LinePath"
import { Marker } from "@/components/curve/charts/Marker"
import { Tooltip } from "@/components/curve/charts/Tooltip"
import { linear, niceDomain, sqrtYears } from "@/components/curve/charts/scale"

// Reduced motion: everything renders in its final state, so the output is deterministic.
beforeAll(() => {
  const query = { matches: true, media: "(prefers-reduced-motion)", addEventListener: () => {}, removeEventListener: () => {} }
  vi.stubGlobal("matchMedia", () => query)
})
afterAll(() => vi.unstubAllGlobals())
afterEach(cleanup)

describe("scales", () => {
  it("maps linearly, and a flat domain lands on the range start", () => {
    expect(linear([0, 10], [0, 100])(2.5)).toBe(25)
    expect(linear([5, 5], [10, 20])(5)).toBe(10)
  })

  it("maps maturities with a square root so short ends get room", () => {
    const x = sqrtYears(30, [0, 800])
    expect(x(7.5)).toBe(400)
    expect(x(0)).toBe(0)
    expect(x(30)).toBe(800)
  })

  it("pads a domain out to the step", () => {
    expect(niceDomain([3.26, 5.44], 0.4)).toEqual([3.2, 5.6])
  })

  it("keeps values already on the step where they are", () => {
    expect(niceDomain([3.2, 5.6], 0.4)).toEqual([3.2, 5.6])
  })

  it("widens a single or repeated value by one step each side", () => {
    expect(niceDomain([4], 0.5)).toEqual([3.5, 4.5])
    expect(niceDomain([4, 4], 0.5)).toEqual([3.5, 4.5])
  })

  it("ignores non-finite values and falls back to [0, step]", () => {
    expect(niceDomain([3.26, Number.NaN, 5.44, Number.POSITIVE_INFINITY], 0.4)).toEqual([3.2, 5.6])
    expect(niceDomain([], 0.5)).toEqual([0, 0.5])
    expect(niceDomain([Number.NaN], 0.5)).toEqual([0, 0.5])
  })

  it("does not leak floating-point noise", () => {
    expect(niceDomain([0.1, 0.7], 0.1)).toEqual([0.1, 0.7])
  })

  it("does not mutate its input", () => {
    const values = [5.44, 3.26]
    niceDomain(values, 0.4)
    expect(values).toEqual([5.44, 3.26])
  })
})

describe("Num", () => {
  it("shows percent with two decimals", () => {
    render(<Num value={5.05} format="pct" />)
    expect(screen.getByText("5.05%").className).toContain("curve-num")
  })

  it("shows basis points signed, with a real minus", () => {
    render(
      <>
        <Num value={74.2} format="bp" />
        <Num value={-16} format="bp" />
        <Num value={0} format="bp" />
      </>,
    )
    expect(screen.getByText("+74bp")).toBeTruthy()
    expect(screen.getByText("−16bp")).toBeTruthy()
    expect(screen.getByText("0bp")).toBeTruthy()
  })

  it("shows plain numbers", () => {
    render(<Num value={12.3456} format="plain" />)
    expect(screen.getByText("12.35")).toBeTruthy()
  })
})

describe("LinePath", () => {
  it("draws a 2px round-joined line from points", () => {
    const { container } = render(
      <svg>
        <LinePath
          points={[
            [0, 10],
            [20, 5],
          ]}
          color="#f00"
        />
      </svg>,
    )
    const path = container.querySelector("path")!
    expect(path.getAttribute("d")).toBe("M0,10L20,5")
    expect(path.getAttribute("stroke")).toBe("#f00")
    expect(path.getAttribute("stroke-width")).toBe("2")
    expect(path.getAttribute("stroke-linejoin")).toBe("round")
  })

  it("prefers an explicit d", () => {
    const { container } = render(
      <svg>
        <LinePath d="M1,1L2,2" color="#000" />
      </svg>,
    )
    expect(container.querySelector("path")!.getAttribute("d")).toBe("M1,1L2,2")
  })

  it("dashes when asked", () => {
    const { container } = render(
      <svg>
        <LinePath d="M0,0L9,9" color="#000" dashed />
      </svg>,
    )
    expect(container.querySelector("path")!.getAttribute("stroke-dasharray")).toBeTruthy()
  })
})

describe("Marker, Band and Axis", () => {
  it("rings a marker at least 8px across in the surface colour", () => {
    const { container } = render(
      <svg>
        <Marker cx={10} cy={20} color="#0a0" />
      </svg>,
    )
    const circle = container.querySelector("circle")!
    expect(Number(circle.getAttribute("r")) * 2).toBeGreaterThanOrEqual(8)
    expect(circle.getAttribute("stroke")).toContain("--curve-surface")
    expect(circle.getAttribute("stroke-width")).toBe("2")
    expect(circle.getAttribute("fill")).toBe("#0a0")
  })

  it("fills a band between two lines", () => {
    const { container } = render(
      <svg>
        <Band
          upper={[
            [0, 0],
            [10, 0],
          ]}
          lower={[
            [0, 8],
            [10, 6],
          ]}
          color="#00f"
        />
      </svg>,
    )
    expect(container.querySelector("path")!.getAttribute("d")).toBe("M0,0L10,0L10,6L0,8Z")
  })

  it("draws a y axis with gridlines and labels", () => {
    const { container } = render(
      <svg>
        <Axis orientation="y" length={300} ticks={[{ pos: 10, label: "4.0%" }, { pos: 50, label: "5.0%" }]} />
      </svg>,
    )
    expect(container.querySelectorAll("line")).toHaveLength(2)
    expect(screen.getByText("5.0%")).toBeTruthy()
  })

  it("draws an x axis with labels", () => {
    render(
      <svg>
        <Axis orientation="x" length={100} ticks={[{ pos: 0, label: "3M" }, { pos: 90, label: "10Y" }]} />
      </svg>,
    )
    expect(screen.getByText("10Y")).toBeTruthy()
  })
})

describe("Bars", () => {
  const bars = [
    { key: "a", x: 0, y: 20, height: 30 },
    { key: "b", x: 20, y: 30, height: 20 },
  ]

  it("leaves a 2px gap between adjacent bars", () => {
    const { container } = render(
      <svg>
        <Bars bars={bars} slot={20} color="#f80" />
      </svg>,
    )
    const paths = container.querySelectorAll("path")
    expect(paths).toHaveLength(2)
    // First bar spans x 1 to 19, second 21 to 39: 2px apart.
    expect(paths[0].getAttribute("d")).toContain("M1,50")
    expect(paths[1].getAttribute("d")).toContain("M21,50")
    expect(paths[0].getAttribute("fill")).toBe("#f80")
  })

  it("rounds the free end by 4px", () => {
    const { container } = render(
      <svg>
        <Bars bars={bars} slot={20} color="#f80" />
      </svg>,
    )
    expect(container.querySelector("path")!.getAttribute("d")).toContain("A4,4")
  })

  it("skips a bar with no height", () => {
    const { container } = render(
      <svg>
        <Bars bars={[{ key: "z", x: 0, y: 50, height: 0 }]} slot={20} color="#f80" />
      </svg>,
    )
    expect(container.querySelectorAll("path")).toHaveLength(0)
  })
})

describe("Tooltip", () => {
  it("is positioned in its container and ignores the pointer", () => {
    render(
      <Tooltip x={120} y={40}>
        10Y 4.52%
      </Tooltip>,
    )
    const tip = screen.getByRole("tooltip")
    expect(tip.textContent).toBe("10Y 4.52%")
    expect(tip.style.left).toBe("120px")
    expect(tip.style.top).toBe("40px")
    expect(tip.className).toContain("curve-tooltip")
  })
})

describe("reduced motion keeps marks visible and hydration-safe", () => {
  // motion nodes write their resolved state to the DOM; a hidden initial state would show here
  it("renders motion nodes in their final state", () => {
    const { container } = render(
      <svg>
        <LinePath d="M0,0L9,9" color="#000" />
        <LinePath d="M0,0L9,9" color="#000" dashed />
        <Band upper={[[0, 0], [5, 0]]} lower={[[0, 4], [5, 4]]} color="#00f" opacity={0.2} />
        <Marker cx={1} cy={1} color="#0a0" />
        <Bars bars={[{ key: "a", x: 0, y: 5, height: 5 }]} slot={10} color="#f80" />
      </svg>,
    )
    const solid = container.querySelectorAll("path")[0]
    expect(solid.getAttribute("pathLength")).toBe("1")
    expect(solid.getAttribute("style") ?? "").not.toMatch(/opacity:\s*0(;|$)/)
    const [, dashed, band, bar] = Array.from(container.querySelectorAll("path"))
    expect(dashed.getAttribute("style") ?? "").not.toMatch(/opacity:\s*0(;|$)/)
    expect(band.getAttribute("fill-opacity") ?? band.getAttribute("style")).toMatch(/0\.2/)
    expect(bar.getAttribute("style") ?? "").not.toMatch(/scale/)
    expect((container.querySelector("circle")!.getAttribute("style") ?? "")).not.toMatch(/opacity:\s*0(;|$)/)
  })

  it("keys axis ticks by position so repeated labels do not collide", () => {
    const { container } = render(
      <svg>
        <Axis orientation="y" length={10} ticks={[{ pos: 1, label: "4%" }, { pos: 2, label: "4%" }]} />
      </svg>,
    )
    expect(container.querySelectorAll("line")).toHaveLength(2)
  })
})

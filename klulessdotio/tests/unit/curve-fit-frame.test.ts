import { readFileSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import { fitFrame, MIN_CHART_H } from "@/components/curve/charts/fitFrame"
import { keepStepLabels } from "@/components/curve/front/ExpectChart"
import { placeLabels } from "@/lib/curve/front/annotations"
import { DAY_SEGMENT, NIGHT_SEGMENT } from "@/lib/curve/colors"
import { cardTheme } from "@/lib/curve/card/theme"

const DESIGN = { w: 760, h: 300, plot: { left: 8, right: 700, top: 24, bottom: 266 } } as const

describe("fitFrame", () => {
  it("keeps the design frame until the chart is measured, and when it has room", () => {
    expect(fitFrame(DESIGN, null)).toEqual({ W: 760, H: 300, PLOT: DESIGN.plot })
    expect(fitFrame(DESIGN, 0)).toEqual({ W: 760, H: 300, PLOT: DESIGN.plot })
    expect(fitFrame(DESIGN, 900)).toEqual({ W: 760, H: 300, PLOT: DESIGN.plot })
  })

  it("draws a narrow chart in real pixels, never shorter than 200, with the same margins", () => {
    const f = fitFrame(DESIGN, 318)
    expect(MIN_CHART_H).toBe(200)
    expect(f.W).toBe(318)
    expect(f.H).toBe(200)
    // The right axis column and the bottom label row keep their size, so text keeps its size too
    expect(f.PLOT).toEqual({ left: 8, right: 318 - 60, top: 24, bottom: 200 - 34 })
  })

  it("keeps the design shape where that is taller than 200", () => {
    const f = fitFrame(DESIGN, 608)
    expect(f.W).toBe(608)
    expect(f.H).toBe(240)
  })

  it("reserves MIN_CHART_H in CSS on a phone for every fitted chart but the scrolling blocks chart", () => {
    const css = readFileSync(path.join(process.cwd(), "app/curve/blocks.css"), "utf8")
    const rule = /@media \(max-width: 760px\)[\s\S]*?\.curve :not\(\.curve-chart-inner\) > \.curve-chart-svg \{\s*min-height: (\d+)px;/.exec(css)
    expect(rule?.[1]).toBe(String(MIN_CHART_H))
  })

  it("uses a chart's narrow right margin when it has one", () => {
    expect(fitFrame({ ...DESIGN, narrowRight: 40 }, 300).PLOT.right).toBe(260)
    expect(fitFrame({ ...DESIGN, narrowRight: 40 }, 900).PLOT.right).toBe(700)
  })
})

describe("placeLabels keeps notes out of the axis label band", () => {
  // The 2Y YTD chart on a phone: a 318 wide frame, plot 8 to 258, the low in February and a Fed move in mid September
  it("keeps every placed label between the plot edges", () => {
    const labels = [
      { x: 48, text: "27 Feb · 2Y low 3.38%" },
      { x: 186, text: "16 Sep · Fed +25bp" },
      { x: 250, text: "29 Oct · Fed +25bp" },
    ]
    const left = 8
    const right = 258
    const placed = placeLabels(labels, right, 3, left)
    placed.forEach((p, i) => {
      if (!p) return
      const width = labels[i].text.length * 6.4
      const from = p.anchor === "start" ? labels[i].x + 6 : labels[i].x - 6 - width
      expect(from, labels[i].text).toBeGreaterThanOrEqual(left)
      expect(from + width, labels[i].text).toBeLessThanOrEqual(right)
    })
    expect(placed[1]).toEqual({ row: 1, anchor: "end" })
  })

  it("drops a label that fits on neither side of its line", () => {
    expect(placeLabels([{ x: 60, text: "a label far too long for this plot" }], 160, 3, 8)).toEqual([null])
  })
})

describe("keepStepLabels", () => {
  it("keeps every label with room, as at the design width", () => {
    expect(keepStepLabels([[200, 190], [300, 180], [420, 170]])).toEqual([true, true, true])
  })

  it("drops a label that would touch the last one kept, and keeps one far enough above it", () => {
    // 4.38, 4.54, 4.68, 4.66 and 4.70 on a 318 wide phone frame
    const centres: [number, number][] = [[82, 205], [113, 192], [150, 187], [200, 188], [253, 186]]
    expect(keepStepLabels(centres)).toEqual([true, true, false, true, true])
  })

  it("drops a label under the next meeting's note", () => {
    const note = { left: 63, right: 172, top: 24, bottom: 40 }
    expect(keepStepLabels([[82, 205], [113, 38], [200, 36]], [note])).toEqual([true, false, true])
  })
})

describe("segment colours", () => {
  const css = readFileSync(path.join(process.cwd(), "app/curve/curve.css"), "utf8")
  const block = (selector: string) => css.slice(css.indexOf(selector), css.indexOf("}", css.indexOf(selector)))
  const token = (text: string, name: string) => text.match(new RegExp(`--curve-${name}:\\s*(#[0-9a-fA-F]{6})`))?.[1].toLowerCase()

  it("match the page's day and night CSS tokens", () => {
    const night = block(".curve {")
    const day = block('.curve[data-tone="day"] {')
    for (const seg of ["front", "belly", "long"] as const) {
      expect(token(night, seg), `night ${seg}`).toBe(NIGHT_SEGMENT[seg])
      expect(token(day, seg), `day ${seg}`).toBe(DAY_SEGMENT[seg])
    }
  })

  it("are the share card's colours, day on the day sky and night on the night sky", () => {
    expect(cardTheme("day").seg).toEqual(DAY_SEGMENT)
    expect(cardTheme("night").seg).toEqual(NIGHT_SEGMENT)
  })
})

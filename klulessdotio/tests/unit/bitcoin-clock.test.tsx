import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
import { ClockFigure } from "@/components/bitcoin/ClockFigure"

const sum = () => screen.getByTestId("clock-sum").textContent
const click = (name: string) => fireEvent.click(screen.getByRole("button", { name }))

describe("ClockFigure", () => {
  afterEach(cleanup)

  it("starts on 9 + 7 = 3 mod 13", () => {
    render(<ClockFigure initialA={9} initialB={7} />)
    expect(sum()).toBe("9 + 7 = 3")
    expect(screen.getByText("mod 13")).toBeTruthy()
    expect(screen.getByRole("status").textContent).toContain("9 + 7 = 16, which is 3 on a 13-hour clock")
  })

  it("multiplies: 9 × 7 = 11, after 4 laps", () => {
    render(<ClockFigure initialA={9} initialB={7} />)
    click("Times")
    expect(sum()).toBe("9 × 7 = 11")
    expect(screen.getByRole("status").textContent).toContain("63")
    expect(screen.getByRole("status").textContent).toContain("4 laps")
  })

  it("draws no b arc for 9 × 0", () => {
    const { container } = render(<ClockFigure initialA={9} initialB={0} />)
    click("Times")
    expect(sum()).toBe("9 × 0 = 0")
    expect(container.querySelector('[data-arc="b"]')).toBeNull()
  })

  it("wraps the steppers around the clock", () => {
    render(<ClockFigure initialA={12} initialB={7} />)
    click("Increase a")
    expect(sum()).toBe("0 + 7 = 7")
    click("Decrease b")
    expect(sum()).toBe("0 + 6 = 6")
  })

  it("marks which operation is on", () => {
    render(<ClockFigure initialA={9} initialB={7} />)
    expect(screen.getByRole("button", { name: "Plus" }).getAttribute("aria-pressed")).toBe("true")
    click("Times")
    expect(screen.getByRole("button", { name: "Plus" }).getAttribute("aria-pressed")).toBe("false")
    expect(screen.getByRole("button", { name: "Times" }).getAttribute("aria-pressed")).toBe("true")
  })

  it("uses no hex colours in the drawing", () => {
    const { container } = render(<ClockFigure initialA={9} initialB={7} />)
    expect(container.innerHTML).not.toMatch(/#[0-9a-fA-F]{3,8}\b/)
  })
})

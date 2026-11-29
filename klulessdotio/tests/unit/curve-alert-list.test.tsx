import { afterEach, describe, expect, it } from "vitest"
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { ALERTS_SHOWN, AlertList, type AlertRow } from "@/components/curve/AlertList"

const rows = (n: number): AlertRow[] =>
  Array.from({ length: n }, (_, i) => ({ day: `2025-0${(i % 9) + 1}-1${i % 10}`, when: `day ${i}`, text: `Became stretched ${i}` }))

afterEach(cleanup)

describe("AlertList", () => {
  it("renders nothing without changes", () => {
    const { container } = render(<AlertList rows={[]} />)
    expect(container.firstChild).toBeNull()
  })

  it("shows every row and no toggle when there are only a few", () => {
    render(<AlertList rows={rows(ALERTS_SHOWN)} />)
    expect(screen.getAllByRole("listitem")).toHaveLength(ALERTS_SHOWN)
    expect(screen.queryByRole("button")).toBeNull()
  })

  it("folds a long list to the latest few and opens on demand", () => {
    render(<AlertList rows={rows(11)} />)
    expect(screen.getAllByRole("listitem")).toHaveLength(ALERTS_SHOWN)
    const toggle = screen.getByRole("button", { name: "Show 8 more changes" })
    expect(toggle.getAttribute("aria-expanded")).toBe("false")
    expect(screen.getByText("Became stretched 0")).toBeTruthy()

    fireEvent.click(toggle)
    expect(screen.getAllByRole("listitem")).toHaveLength(11)
    expect(screen.getByRole("button", { name: "Show fewer" }).getAttribute("aria-expanded")).toBe("true")

    fireEvent.click(screen.getByRole("button", { name: "Show fewer" }))
    expect(screen.getAllByRole("listitem")).toHaveLength(ALERTS_SHOWN)
  })

  it("uses the singular for one hidden change", () => {
    render(<AlertList rows={rows(ALERTS_SHOWN + 1)} />)
    expect(screen.getByRole("button", { name: "Show 1 more change" })).toBeTruthy()
  })
})

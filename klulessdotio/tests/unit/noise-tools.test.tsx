import { cleanup, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
import { Tools } from "@/components/noise/Tools"

afterEach(cleanup)

describe("Tools", () => {
  it("lists the curve and the folk indexes as same-site links", () => {
    render(<Tools />)
    expect(screen.getByRole("heading", { name: "Tools" })).toBeTruthy()
    const curve = screen.getAllByRole("link").filter((a) => a.getAttribute("href") === "/curve")
    const indexes = screen.getAllByRole("link").filter((a) => a.getAttribute("href") === "/indexes")
    expect(curve.length).toBeGreaterThan(0)
    expect(indexes.length).toBeGreaterThan(0)
    for (const a of [...curve, ...indexes]) expect(a.getAttribute("target")).toBeNull()
    expect(screen.getByText("Curve blocks")).toBeTruthy()
    expect(screen.getByText("Folk indexes")).toBeTruthy()
    expect(screen.getByText("The US yield curve in three blocks, live from FRED.")).toBeTruthy()
    expect(screen.getByText("Odd recession signals, checked against real data.")).toBeTruthy()
  })
})

describe("Tools: robot map", () => {
  it("links the robot training data map on this site", () => {
    render(<Tools />)
    const links = screen.getAllByRole("link").filter((a) => a.getAttribute("href") === "/robot-training-data")
    expect(links.length).toBeGreaterThan(0)
    for (const a of links) expect(a.getAttribute("target")).toBeNull()
    expect(screen.getByText("Who gets paid to teach a robot?")).toBeTruthy()
    expect(screen.getByText("A sourced map of who records robot training data, and who buys it.")).toBeTruthy()
  })
})

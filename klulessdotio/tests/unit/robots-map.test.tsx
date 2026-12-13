import { fireEvent, render, screen, within } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
import { cleanup } from "@testing-library/react"
import { RecordCard } from "@/components/robots/RecordCard"
import { RobotMap } from "@/components/robots/RobotMap"
import { DATA, type MapRecord } from "@/lib/robots/data"

afterEach(cleanup)

const byId = (id: string) => DATA.records.find((r) => r.id === id) as MapRecord
const pin = (name: RegExp) => screen.getByRole("button", { name })

describe("RobotMap", () => {
  it("draws a pin per place, named with its count", () => {
    render(<RobotMap />)
    expect(pin(/^Metro Manila: \d+ records$/)).toBeTruthy()
    expect(pin(/^Seoul: \d+ records?$/)).toBeTruthy()
  })

  it("opens a place's records in the panel and closes again", () => {
    render(<RobotMap />)
    fireEvent.click(pin(/^Metro Manila: /))
    const panel = screen.getByRole("heading", { level: 2, name: "Metro Manila" }).closest("aside") as HTMLElement
    expect(within(panel).getByText("Flipside / Nexscient / Undisclosed US robotics AI customer")).toBeTruthy()
    expect(within(panel).getByText("Astro Robotics (Manila) / Telexistence")).toBeTruthy()
    expect(pin(/^Metro Manila: /).getAttribute("aria-pressed")).toBe("true")
    fireEvent.click(within(panel).getByRole("button", { name: "Close" }))
    expect(screen.getByRole("heading", { level: 2, name: "Pick a place" })).toBeTruthy()
  })

  it("opens a place from the keyboard", () => {
    render(<RobotMap />)
    fireEvent.keyDown(pin(/^Seoul: /), { key: "Enter" })
    expect(screen.getByRole("heading", { level: 2, name: "Seoul" })).toBeTruthy()
  })

  it("narrows to one stage, then adds another, and All brings everything back", () => {
    render(<RobotMap />)
    const all = screen.getByRole("button", { name: /^All \d+$/ })
    const operating = screen.getByRole("button", { name: /^Operating system \d+$/ })
    fireEvent.click(operating)
    expect(operating.getAttribute("aria-pressed")).toBe("true")
    expect(all.getAttribute("aria-pressed")).toBe("false")
    // A head office that only appears in signed deals drops off the map.
    expect(screen.queryByRole("button", { name: /^Odense: / })).toBeNull()
    fireEvent.click(screen.getByRole("button", { name: /^Signed deal or award \d+$/ }))
    expect(screen.getByRole("button", { name: /^Odense: / })).toBeTruthy()
    fireEvent.click(all)
    expect(all.getAttribute("aria-pressed")).toBe("true")
  })

  it("turning off the last stage shows everything rather than an empty map", () => {
    render(<RobotMap />)
    const operating = screen.getByRole("button", { name: /^Operating system \d+$/ })
    fireEvent.click(operating)
    fireEvent.click(operating)
    expect(screen.getByRole("button", { name: /^All \d+$/ }).getAttribute("aria-pressed")).toBe("true")
  })

  it("zooms in and back out to the whole world", () => {
    const { container } = render(<RobotMap />)
    const svg = container.querySelector("svg") as SVGSVGElement
    expect(svg.getAttribute("viewBox")).toBe("0 0 1000 520")
    fireEvent.click(screen.getByRole("button", { name: "Zoom in" }))
    expect(svg.getAttribute("viewBox")).not.toBe("0 0 1000 520")
    fireEvent.click(screen.getByRole("button", { name: "Show the whole world" }))
    expect(svg.getAttribute("viewBox")).toBe("0 0 1000 520")
  })
})

describe("RecordCard", () => {
  it("shows what the source documents, what it doesn't, where, and links out", () => {
    render(<RecordCard record={byId("A01")} />)
    expect(screen.getByText(/28,000\+ hours/)).toBeTruthy()
    expect(screen.getByText(/No name, fees, worker pay/)).toBeTruthy()
    expect(screen.getByText(/Metro Manila to United States\. The source names this place\./)).toBeTruthy()
    const link = screen.getByRole("link", { name: "SEC exhibit" })
    expect(link.getAttribute("href")).toContain("sec.gov")
    expect(link.getAttribute("rel")).toBe("noopener noreferrer")
  })

  it("says when a pin sits on a head office", () => {
    render(<RecordCard record={byId("B17")} />)
    expect(screen.getByText(/Placed at a head office/)).toBeTruthy()
  })

  it("explains a record with no place", () => {
    render(<RecordCard record={byId("B44")} />)
    expect(screen.getByText(/32 countries/, { selector: ".rb-record-place" })).toBeTruthy()
  })
})

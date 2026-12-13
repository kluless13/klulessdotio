import { cleanup, render, screen, within } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
import { AddressChain } from "@/components/bitcoin/AddressChain"
import { BeingDone } from "@/components/bitcoin/BeingDone"
import { KeySection } from "@/components/bitcoin/CurveSections"
import { ExposedCard } from "@/components/bitcoin/ExposedCard"
import { Fold } from "@/components/bitcoin/Fold"
import { Hero } from "@/components/bitcoin/Hero"
import { NewsBox } from "@/components/bitcoin/NewsBox"
import { QuantumCards } from "@/components/bitcoin/QuantumCards"
import { Sources } from "@/components/bitcoin/Sources"
import { UsesTable } from "@/components/bitcoin/UsesTable"
import { addressChain } from "@/lib/bitcoin/chain"
import { QUBIT_ROWS, SOURCES } from "@/lib/bitcoin/copy"

const noDashesOrHexInSvg = (html: string) => {
  expect(html).not.toMatch(/[–—]/)
  for (const svg of html.match(/<svg[\s\S]*?<\/svg>/g) ?? []) expect(svg).not.toMatch(/#[0-9a-fA-F]{3,8}\b/)
}

describe("bitcoin page sections", () => {
  afterEach(cleanup)

  it("leads with the question and the short answer", () => {
    render(<Hero />)
    expect(screen.getByRole("heading", { level: 1, name: "Can quantum computers break Bitcoin?" })).toBeTruthy()
    expect(screen.getByText(/not its hashing/)).toBeTruthy()
    expect(screen.getByText("<500k")).toBeTruthy()
  })

  it("dates the news box", () => {
    const { container } = render(<NewsBox />)
    expect(screen.getByRole("heading", { name: "December 2026: what happened" })).toBeTruthy()
    expect(screen.getByText(/Updated 13 Dec 2026/)).toBeTruthy()
    noDashesOrHexInSvg(container.innerHTML)
  })

  it("has a row each for signatures, hashes and encryption", () => {
    render(<UsesTable />)
    const rows = screen.getAllByRole("row").slice(1)
    expect(rows.map((r) => within(r).getByRole("rowheader").textContent)).toEqual(["Signatures", "Hashes", "Encryption"])
  })

  it("walks key 1 from public key to both addresses", () => {
    render(<AddressChain chain={addressChain(BigInt(1))} />)
    expect(screen.getByText("751e76e8199196d454941c45d1b3a323f1433bd6")).toBeTruthy()
    expect(screen.getByText("1BgGZ9tcN4rm9KBzDn7KprQz87SZ26SAMH")).toBeTruthy()
    expect(screen.getByText("bc1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t4")).toBeTruthy()
    expect(screen.getByText(/bots empty it within seconds/)).toBeTruthy()
  })

  it("draws qubit bars on a log scale with today's chip at 105", () => {
    const { container } = render(<QuantumCards />)
    const bars = [...container.querySelectorAll<HTMLElement>("[data-qubits]")]
    expect(bars).toHaveLength(QUBIT_ROWS.length)
    const width = (el: HTMLElement) => parseFloat(el.style.width)
    const top = Math.log10(Math.max(...QUBIT_ROWS.map((r) => r.physical)))
    for (const [i, row] of QUBIT_ROWS.entries()) {
      expect(width(bars[i])).toBeCloseTo((Math.log10(row.physical) / top) * 100, 1)
    }
    expect(screen.getByText("105")).toBeTruthy()
    expect(screen.getByText(/28 to 49%/)).toBeTruthy()
    noDashesOrHexInSvg(container.innerHTML)
  })

  it("shows who counts what as exposed, the mempool odds and Satoshi-era coins", () => {
    const { container } = render(<ExposedCard />)
    expect(screen.getByText("4 to 10")).toBeTruthy()
    expect(screen.getByText("33%")).toBeTruthy()
    expect(screen.getByText(/just under 41%/)).toBeTruthy()
    expect(screen.getByText(/0.6M to 1.1M BTC/)).toBeTruthy()
    noDashesOrHexInSvg(container.innerHTML)
  })

  it("lists what's being done", () => {
    render(<BeingDone />)
    expect(screen.getByText("BIP-360")).toBeTruthy()
    expect(screen.getByText("What you can do")).toBeTruthy()
  })

  it("links every source with its date", () => {
    render(<Sources />)
    const links = screen.getAllByRole("link")
    expect(links).toHaveLength(SOURCES.length)
    for (const source of SOURCES) expect(screen.getByRole("link", { name: new RegExp(source.title.slice(0, 20).replace(/[$()]/g, "\\$&")) }).getAttribute("href")).toBe(source.url)
  })

  it("folds the maths away by default", () => {
    const { container } = render(
      <Fold title="adding two points">
        <p>slope</p>
      </Fold>,
    )
    const details = container.querySelector("details")!
    expect(details.open).toBe(false)
    expect(container.querySelector("summary")!.textContent).toBe("Show the maths: adding two points")
  })
})

describe("copy accuracy", () => {
  afterEach(cleanup)

  it("counts additions correctly: k copies of G take k − 1 additions", () => {
    const { container } = render(<KeySection />)
    expect(container.textContent).not.toContain("add it to itself k times")
    expect(container.textContent).toContain("7 hops, not 28")
  })

  it("dates the Willow qubit count instead of calling it Google's best chip", () => {
    render(<Hero />)
    expect(document.body.textContent).not.toContain("best chip")
    expect(document.body.textContent).toContain("Willow chip (2024)")
  })

  it("doesn't tell readers addresses are safe a section before showing exposed ones", () => {
    const { container } = render(<QuantumCards />)
    expect(container.textContent).not.toContain("addresses stay safe")
  })
})


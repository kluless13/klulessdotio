import { act, cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { AddressChecker } from "@/components/bitcoin/AddressChecker"

const WIF = "5HueCGU8rMjxEXxiPuD5BDku4MkFqeZyd4dZ1jvhTVqvbTLvyTJ"
const TAPROOT = "bc1p0xlxvlhemja6c4dqv22uapctqupfhlxm9h8z3k2e72q4k9hcz7vqzk5jj0"

const input = () => screen.getByRole("textbox", { name: "Bitcoin address" }) as HTMLInputElement
const type = (value: string) => fireEvent.change(input(), { target: { value } })
const verdict = () => screen.getByRole("status")

function setClipboard(value: unknown) {
  Object.defineProperty(navigator, "clipboard", { value, configurable: true })
}

describe("AddressChecker", () => {
  beforeEach(() => setClipboard(undefined))
  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
  })

  it.each([
    ["1BgGZ9tcN4rm9KBzDn7KprQz87SZ26SAMH", "Hidden behind a hash", "Legacy (P2PKH), checksum OK"],
    ["bc1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t4", "Hidden behind a hash", "SegWit (P2WPKH), checksum OK"],
    ["3J98t1WpEZ73CNmQviecrnyiWrnqRhWNLy", "Depends what's inside", "Script hash (P2SH), checksum OK"],
    ["bc1qrp33g0q5c5txsp9arysrx4k6zdkfs4nce4xj0gdcccefvpysxf3qccfmv3", "Depends what's inside", "SegWit script (P2WSH), checksum OK"],
    [TAPROOT, "Public key on show", "Taproot (P2TR), checksum OK"],
    ["BC1SW50QGDZ25J", "A future address type", "Version 16, checksum OK"],
    ["tb1qw508d6qejxtdg4y5r3zarvary0c5xw7kxpjzsx", "Hidden behind a hash", "SegWit (P2WPKH), checksum OK, testnet"],
  ])("reads %s as %s", (address, heading, detail) => {
    render(<AddressChecker />)
    type(address)
    expect(verdict().querySelector("h3")!.textContent).toBe(heading)
    expect(verdict().textContent).toContain(detail)
  })

  it("says plainly when the text isn't an address", () => {
    render(<AddressChecker />)
    type("1BgGZ9tcN4rm9KBzDn7KprQz87SZ26SAMx")
    expect(verdict().textContent).toContain("That doesn't look like a valid Bitcoin address. Check for a typo.")
    expect(verdict().textContent).not.toContain("checksum OK")
  })

  it("shows nothing for an empty box", () => {
    render(<AddressChecker />)
    type("  ")
    expect(verdict().textContent).toBe("")
  })

  it("stops on a private key, clears it and keeps it out of the page", () => {
    render(<AddressChecker />)
    type(WIF)
    expect(verdict().querySelector("h3")!.textContent).toBe("Stopped")
    expect(input().value).toBe("")
    expect(document.body.innerHTML).not.toContain(WIF)
  })

  it("has no form and no name, so nothing can submit", () => {
    const { container } = render(<AddressChecker />)
    expect(container.querySelector("form")).toBeNull()
    expect(input().hasAttribute("name")).toBe(false)
    expect(input().getAttribute("autocomplete")).toBe("off")
  })

  it("never changes the URL or calls the network", () => {
    const fetchSpy = vi.fn()
    vi.stubGlobal("fetch", fetchSpy)
    const before = window.location.href
    render(<AddressChecker />)
    type(TAPROOT)
    type(WIF)
    fireEvent.keyDown(input(), { key: "Enter" })
    expect(window.location.href).toBe(before)
    expect(fetchSpy).not.toHaveBeenCalled()
  })

  it("pastes from the clipboard and checks it", async () => {
    setClipboard({ readText: vi.fn().mockResolvedValue(TAPROOT) })
    render(<AddressChecker />)
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Paste" }))
    })
    expect(input().value).toBe(TAPROOT)
    expect(verdict().querySelector("h3")!.textContent).toBe("Public key on show")
  })

  it("clears a pasted private key too", async () => {
    setClipboard({ readText: vi.fn().mockResolvedValue(WIF) })
    render(<AddressChecker />)
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Paste" }))
    })
    expect(input().value).toBe("")
    expect(document.body.innerHTML).not.toContain(WIF)
  })

  it("hides Paste when the clipboard API is missing", () => {
    render(<AddressChecker />)
    expect(screen.queryByRole("button", { name: "Paste" })).toBeNull()
  })

  it("checks pasted text before the browser joins its lines", () => {
    const seed = "abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about"
    render(<AddressChecker />)
    fireEvent.paste(input(), { clipboardData: { getData: () => seed.split(" ").join("\n") } })
    expect(verdict().querySelector("h3")!.textContent).toBe("Stopped")
    expect(input().value).toBe("")
  })

  it("replaces the input after a wipe, so undo can't bring the key back", () => {
    render(<AddressChecker />)
    const before = input()
    type(WIF)
    expect(input()).not.toBe(before)
  })

  it("asks writing-assistant extensions to stay out", () => {
    render(<AddressChecker />)
    expect(input().getAttribute("data-gramm")).toBe("false")
    expect(input().getAttribute("data-enable-grammarly")).toBe("false")
  })
})

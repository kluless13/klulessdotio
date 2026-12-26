// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it } from "vitest"
import { NOTES_KEY, ORDER_KEY, readLastOrder, readNotes } from "@/components/amy/checkout/order"
import { NoteRow } from "@/components/amy/thanks/NoteRow"

const noop = () => {}

const order = {
  number: 4821,
  items: [{ key: "reading:birth-chart", title: "Birth chart reading", price: 199 }],
  total: 199,
  firstName: "Maya",
  email: "maya@example.com",
  partnerName: "",
  paidWith: { method: "card", brand: "Visa", ending: "4242" },
}

beforeEach(() => {
  window.sessionStorage.clear()
  window.localStorage.clear()
})

afterEach(cleanup)

describe("editing a saved note", () => {
  it("starts from the saved note, even when it loaded after the row first drew", () => {
    const { rerender } = render(<NoteRow productKey="reading:birth-chart" title="Birth chart reading" note="" onSave={noop} />)
    rerender(<NoteRow productKey="reading:birth-chart" title="Birth chart reading" note="My Saturn return" onSave={noop} />)
    fireEvent.click(screen.getByRole("button", { name: "Edit note for Birth chart reading" }))
    expect(screen.getByRole("textbox")).toHaveProperty("value", "My Saturn return")
  })
})

describe("reading the last order back", () => {
  const stored = (value: unknown) => window.sessionStorage.setItem(ORDER_KEY, JSON.stringify(value))

  it("reads a good order", () => {
    stored(order)
    expect(readLastOrder()?.number).toBe(4821)
  })

  it("ignores an order with no payment details instead of crashing the page", () => {
    stored({ ...order, paidWith: null })
    expect(readLastOrder()).toBeNull()
  })

  it("ignores an order whose items aren't real items", () => {
    stored({ ...order, items: [null, 3] })
    expect(readLastOrder()).toBeNull()
  })

  it("keeps only notes that are text", () => {
    window.localStorage.setItem(NOTES_KEY, JSON.stringify({ "4821": { "reading:birth-chart": "Hello", "reading:love": 7 } }))
    expect(readNotes(4821)).toEqual({ "reading:birth-chart": "Hello" })
  })
})

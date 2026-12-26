import { beforeEach, describe, expect, it } from "vitest"
import { ORDER_KEY, buildOrder, paidWithLine, readLastOrder, readNotes, saveLastOrder, saveNote } from "@/components/amy/checkout/order"

describe("the last order, kept in this tab only", () => {
  beforeEach(() => {
    window.sessionStorage.clear()
    window.localStorage.clear()
  })

  it("builds the order from the bag and the form", () => {
    const order = buildOrder({
      keys: ["guide:aries", "reading:love"],
      name: " Maya Laurent ",
      email: "maya@example.com",
      partnerName: "Theo",
      payment: { method: "card", cardNumber: "4242 4242 4242 4242" },
      number: 1042,
    })
    expect(order.firstName).toBe("Maya")
    expect(order.total).toBe(165)
    expect(order.items.map((i) => i.key)).toEqual(["guide:aries", "reading:love"])
    expect(order.paidWith).toEqual({ method: "card", brand: "Visa", ending: "4242" })
    expect(paidWithLine(order)).toBe("Order 1042 · $165 paid with Visa ending 4242")
  })

  it("names a wallet instead of a card", () => {
    const order = buildOrder({
      keys: ["guide:leo"],
      name: "Ana",
      email: "a@b.co",
      partnerName: "",
      payment: { method: "Apple Pay" },
      number: 7,
    })
    expect(paidWithLine(order)).toBe("Order 7 · $25 paid with Apple Pay")
  })

  it("saves and reads it back, and ignores junk", () => {
    expect(readLastOrder()).toBeNull()
    const order = buildOrder({
      keys: ["guide:leo"],
      name: "Ana",
      email: "a@b.co",
      partnerName: "",
      payment: { method: "PayPal" },
      number: 7,
    })
    saveLastOrder(order)
    expect(readLastOrder()).toEqual(order)
    window.sessionStorage.setItem(ORDER_KEY, "{oops")
    expect(readLastOrder()).toBeNull()
    window.sessionStorage.setItem(ORDER_KEY, JSON.stringify({ number: 1 }))
    expect(readLastOrder()).toBeNull()
  })

  it("keeps notes for Amy per order and reading", () => {
    expect(readNotes(1042)).toEqual({})
    saveNote(1042, "reading:2027", "A possible move abroad in spring, and work.")
    saveNote(1042, "reading:love", "  ")
    expect(readNotes(1042)).toEqual({ "reading:2027": "A possible move abroad in spring, and work." })
    expect(readNotes(9)).toEqual({})
  })
})

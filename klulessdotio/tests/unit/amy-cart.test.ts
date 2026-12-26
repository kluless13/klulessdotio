import { beforeEach, describe, expect, it } from "vitest"
import {
  addItem,
  cartTotal,
  clearCart,
  getCart,
  hasItem,
  readStoredCart,
  removeItem,
  restoreItem,
  CART_KEY,
} from "@/components/amy/cart/store"

describe("Amy's cart", () => {
  beforeEach(() => {
    window.localStorage.clear()
    clearCart()
  })

  it("starts empty", () => {
    expect(getCart()).toEqual([])
    expect(cartTotal(getCart())).toBe(0)
  })

  it("adds an item once, keeps the order, and remembers it in this browser", () => {
    addItem("guide:aries")
    addItem("reading:birth-chart")
    addItem("guide:aries")
    expect(getCart()).toEqual(["guide:aries", "reading:birth-chart"])
    expect(hasItem("reading:birth-chart")).toBe(true)
    expect(JSON.parse(window.localStorage.getItem(CART_KEY) ?? "[]")).toEqual(["guide:aries", "reading:birth-chart"])
  })

  it("ignores things that aren't for sale", () => {
    addItem("reading:palm")
    expect(getCart()).toEqual([])
  })

  it("adds up the prices", () => {
    addItem("guide:aries")
    addItem("reading:birth-chart")
    expect(cartTotal(getCart())).toBe(224)
  })

  it("puts a removed item back where it was when undone", () => {
    addItem("guide:aries")
    addItem("reading:birth-chart")
    addItem("reading:love")
    const index = removeItem("reading:birth-chart")
    expect(getCart()).toEqual(["guide:aries", "reading:love"])
    restoreItem("reading:birth-chart", index)
    expect(getCart()).toEqual(["guide:aries", "reading:birth-chart", "reading:love"])
  })

  it("throws away a stored cart it can't read", () => {
    window.localStorage.setItem(CART_KEY, "{not json")
    expect(readStoredCart()).toEqual([])
    window.localStorage.setItem(CART_KEY, JSON.stringify(["guide:leo", 7, "nope"]))
    expect(readStoredCart()).toEqual(["guide:leo"])
  })
})

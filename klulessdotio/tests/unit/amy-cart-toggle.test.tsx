import { act, cleanup, fireEvent, render, renderHook, screen } from "@testing-library/react"
import { createElement } from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { AddToBag } from "@/components/amy/cart/AddToBag"
import { useBagArrival } from "@/components/amy/cart/arrival"
import { beginFlight, endFlight } from "@/components/amy/cart/in-flight"
import { addItem, clearCart, getCart } from "@/components/amy/cart/store"
import { clearUndo, undoRemove } from "@/components/amy/cart/undo"

let clock = 1000

beforeEach(() => {
  window.localStorage.clear()
  clearCart()
  clearUndo()
  clock = 1000
  vi.spyOn(performance, "now").mockImplementation(() => clock)
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe("the bag button toggles", () => {
  it("adds, then takes out again on a second tap, with undo", () => {
    render(createElement(AddToBag, { productKey: "guide:aries" }))
    fireEvent.click(screen.getByRole("button", { name: "Add Aries guide to bag" }))
    expect(getCart()).toEqual(["guide:aries"])

    clock += 400
    fireEvent.click(screen.getByRole("button", { name: "Remove Aries guide from bag" }))
    expect(getCart()).toEqual([])
    expect(screen.getByRole("button", { name: "Add Aries guide to bag" })).toBeTruthy()

    act(() => undoRemove("guide:aries"))
    expect(getCart()).toEqual(["guide:aries"])
  })

  it("treats a quick double-click as one click", () => {
    render(createElement(AddToBag, { productKey: "guide:leo" }))
    const button = screen.getByRole("button", { name: "Add Leo guide to bag" })
    fireEvent.click(button)
    clock += 100
    fireEvent.click(button)
    expect(getCart()).toEqual(["guide:leo"])
  })

  it("re-adding something waiting on undo puts it back where it was", () => {
    addItem("guide:aries")
    addItem("guide:leo")
    render(createElement(AddToBag, { productKey: "guide:aries" }))
    fireEvent.click(screen.getByRole("button", { name: "Remove Aries guide from bag" }))
    expect(getCart()).toEqual(["guide:leo"])
    clock += 400
    fireEvent.click(screen.getByRole("button", { name: "Add Aries guide to bag" }))
    expect(getCart()).toEqual(["guide:aries", "guide:leo"])
  })

  it("shows an item already in the bag as in the bag from the start, without the transition class", () => {
    addItem("guide:aries")
    render(createElement(AddToBag, { productKey: "guide:aries" }))
    const button = screen.getByRole("button", { name: "Remove Aries guide from bag" })
    expect(button.className).toContain("amy-add-in")
    expect(button.className).not.toContain("amy-add-live")
  })
})

describe("the header waits for the orb", () => {
  it("doesn't count an item, or show its note, until its orb lands", () => {
    const { result } = renderHook(() => useBagArrival())
    expect(result.current.shownCount).toBe(0)

    act(() => {
      beginFlight("guide:aries", 600, () => undefined)
      addItem("guide:aries")
    })
    expect(result.current.shownCount).toBe(0)
    expect(result.current.added).toBeNull()

    act(() => endFlight("guide:aries", true))
    expect(result.current.shownCount).toBe(1)
    expect(result.current.added?.title).toBe("Aries guide")
    expect(result.current.arriving).toBe(true)
  })

  it("arrives straight away when nothing flew", () => {
    const { result } = renderHook(() => useBagArrival())
    act(() => addItem("guide:leo"))
    expect(result.current.shownCount).toBe(1)
    expect(result.current.added?.title).toBe("Leo guide")
  })

  it("stays quiet when a flight is called off", () => {
    const { result } = renderHook(() => useBagArrival())
    act(() => {
      beginFlight("guide:aries", 600, () => undefined)
      addItem("guide:aries")
    })
    act(() => endFlight("guide:aries", false))
    expect(result.current.added).toBeNull()
  })
})

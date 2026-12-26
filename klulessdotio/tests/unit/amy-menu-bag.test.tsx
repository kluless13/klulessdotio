// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
import { MenuSheet } from "@/components/amy/MenuSheet"

const noop = () => {}

afterEach(cleanup)

describe("the bag inside the phone menu", () => {
  it("looks like the header bag when it holds items: filled, with its count", () => {
    render(<MenuSheet pathname="/amy" bagLabel="Bag, 2 items" bagCount={2} onClose={noop} onOpenBag={noop} />)
    const bag = screen.getByRole("button", { name: "Bag, 2 items" })
    expect(bag.className).toContain("amy-bag")
    expect(bag.className).toContain("has-items")
    expect(bag.querySelector(".amy-bag-count")?.textContent).toBe("2")
  })

  it("stays plain when the bag is empty", () => {
    render(<MenuSheet pathname="/amy" bagLabel="Bag, empty" bagCount={0} onClose={noop} onOpenBag={noop} />)
    const bag = screen.getByRole("button", { name: "Bag, empty" })
    expect(bag.className).not.toContain("has-items")
    expect(bag.querySelector(".amy-bag-count")).toBeNull()
  })
})

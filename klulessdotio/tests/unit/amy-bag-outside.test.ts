import { describe, expect, it } from "vitest"
import { closesBag } from "@/components/amy/cart/outside-click"

function setup() {
  document.body.innerHTML = `
    <div id="bag"><button id="inside">Checkout</button></div>
    <button id="add" data-keeps-bag=""><span id="add-icon"></span></button>
    <a id="elsewhere" href="#">Guides</a>`
  const get = (id: string) => document.getElementById(id)
  return { bag: get("bag"), get }
}

describe("closesBag", () => {
  it("closes on a click elsewhere on the page", () => {
    const { bag, get } = setup()
    expect(closesBag(get("elsewhere"), bag)).toBe(true)
  })

  it("stays open for clicks inside the bag", () => {
    const { bag, get } = setup()
    expect(closesBag(get("inside"), bag)).toBe(false)
  })

  it("stays open while adding or removing items, even on the button's icon", () => {
    const { bag, get } = setup()
    expect(closesBag(get("add"), bag)).toBe(false)
    expect(closesBag(get("add-icon"), bag)).toBe(false)
  })

  it("does nothing without a bag or a target", () => {
    const { get } = setup()
    expect(closesBag(get("elsewhere"), null)).toBe(false)
    expect(closesBag(null, document.body)).toBe(false)
  })
})

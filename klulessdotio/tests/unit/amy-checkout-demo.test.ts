import { describe, expect, it } from "vitest"
import { DEMO_NAME, demoCard, isDemoCard } from "@/components/amy/checkout/demoCard"
import { EMPTY_FORM, findGaps, isDeclineCard, orderNeeds, type CheckoutForm } from "@/components/amy/checkout/rules"
import { contactNext, saveHint } from "@/components/amy/checkout/format"

const NOW = new Date("2026-12-26T12:00:00Z")

const READY: CheckoutForm = {
  ...EMPTY_FORM,
  contact: { name: "Maya Laurent", email: "maya@example.com" },
  me: { birthDate: "1996-04-14", birthTime: "", birthPlace: "London, United Kingdom" },
}

describe("the demo card", () => {
  it("fills every card field with values that pass", () => {
    const form = { ...READY, card: demoCard(READY.contact.name) }
    expect(findGaps(form, orderNeeds(["reading:birth-chart"]), NOW)).toEqual([])
  })

  it("uses the contact name, or a stand-in when there isn't one", () => {
    expect(demoCard("  Theo Hart ").name).toBe("Theo Hart")
    expect(demoCard("").name).toBe(DEMO_NAME)
  })

  it("is the card that pays, not the one that declines", () => {
    const card = demoCard("")
    expect(card.number).toBe("4242 4242 4242 4242")
    expect(card.expiry).toBe("12 / 29")
    expect(isDeclineCard(card.number)).toBe(false)
    expect(isDeclineCard("4000 0000 0000 0002")).toBe(true)
    expect(isDemoCard(card)).toBe(true)
    expect(isDemoCard(EMPTY_FORM.card)).toBe(false)
  })
})

describe("saying what's next", () => {
  it("names what the birth details still need before they can be saved", () => {
    expect(saveHint("", "")).toBe("Add your birth date and place to save")
    expect(saveHint("1996-04-14", "")).toBe("Add your birth place to save")
    expect(saveHint("", "Lisbon, Portugal")).toBe("Add your birth date to save")
    expect(saveHint("1996-04-14", "Lisbon, Portugal")).toBe("")
  })

  it("names what contact still needs", () => {
    const gaps = (form: CheckoutForm) => findGaps(form, orderNeeds([]), NOW).filter((g) => g.section === "contact")
    expect(contactNext(gaps(EMPTY_FORM))).toBe("Add your name and email")
    expect(contactNext(gaps({ ...EMPTY_FORM, contact: { name: "Maya", email: "" } }))).toBe("Add your email")
    expect(contactNext(gaps({ ...EMPTY_FORM, contact: { name: "Maya", email: "maya@" } }))).toBe("Check your email")
    expect(contactNext(gaps({ ...EMPTY_FORM, contact: { name: "Maya", email: "maya@" } }), false)).toBe("Add your email")
    expect(contactNext(gaps(READY))).toBe("")
  })
})

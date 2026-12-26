import { describe, expect, it } from "vitest"
import {
  EMPTY_FORM,
  cardBrand,
  checkCardNumber,
  checkExpiry,
  findDetailGaps,
  findGaps,
  formatCardNumber,
  formatExpiry,
  isDeclineCard,
  lockNote,
  orderNeeds,
  payHint,
  possessive,
  sectionStatus,
  type CheckoutForm,
} from "@/components/amy/checkout/rules"

const NOW = new Date("2026-12-26T12:00:00Z")

const READY: CheckoutForm = {
  contact: { name: "Maya Laurent", email: "maya@example.com" },
  me: { birthDate: "1996-04-14", birthTime: "06:40", birthPlace: "London, United Kingdom" },
  withPartner: true,
  partner: { name: "Theo", birthDate: "1994-11-02", birthTime: "", birthPlace: "Lisbon, Portugal" },
  card: { number: "4242 4242 4242 4242", expiry: "08 / 29", cvc: "123", name: "Maya Laurent", postcode: "E1 6AN" },
}

const ALL = orderNeeds(["reading:birth-chart", "reading:2027", "reading:love", "guide:aries"])
const with_ = (patch: Partial<CheckoutForm>): CheckoutForm => ({ ...READY, ...patch })

describe("what the order needs", () => {
  it("asks for birth details only when a reading is in the bag", () => {
    expect(orderNeeds(["guide:aries"])).toEqual({ birth: false, partner: false })
    expect(orderNeeds(["guide:aries", "reading:tarot"])).toEqual({ birth: true, partner: false })
    expect(orderNeeds(["reading:love"])).toEqual({ birth: true, partner: true })
  })
})

describe("card checks", () => {
  it("formats the number in fours and the expiry as MM / YY", () => {
    expect(formatCardNumber("4242424242424242")).toBe("4242 4242 4242 4242")
    expect(formatCardNumber("4242-42x42")).toBe("4242 4242")
    expect(formatCardNumber("42424242424242424242")).toBe("4242 4242 4242 4242 424")
    expect(formatExpiry("0829")).toBe("08 / 29")
    expect(formatExpiry("08")).toBe("08")
    expect(formatExpiry("8")).toBe("8")
    expect(formatExpiry("08 / 2")).toBe("08 / 2")
  })

  it("tells empty, half typed, wrong and good numbers apart", () => {
    expect(checkCardNumber("")).toBe("empty")
    expect(checkCardNumber("4242 4242")).toBe("incomplete")
    expect(checkCardNumber("4242 4242 4242 4241")).toBe("invalid")
    expect(checkCardNumber("4242 4242 4242 4242")).toBe("ok")
    expect(checkCardNumber("4000 0000 0000 0002")).toBe("ok")
    expect(checkCardNumber("3782 822463 10005")).toBe("ok")
  })

  it("knows the declined test card", () => {
    expect(isDeclineCard("4000 0000 0000 0002")).toBe(true)
    expect(isDeclineCard("4242 4242 4242 4242")).toBe(false)
  })

  it("checks the expiry against today", () => {
    expect(checkExpiry("", NOW)).toBe("empty")
    expect(checkExpiry("08", NOW)).toBe("incomplete")
    expect(checkExpiry("13 / 29", NOW)).toBe("invalid")
    expect(checkExpiry("11 / 26", NOW)).toBe("expired")
    expect(checkExpiry("12 / 26", NOW)).toBe("ok")
    expect(checkExpiry("08 / 29", NOW)).toBe("ok")
  })

  it("names the brand", () => {
    expect(cardBrand("4242")).toBe("Visa")
    expect(cardBrand("5555 5555")).toBe("Mastercard")
    expect(cardBrand("3782")).toBe("Amex")
    expect(cardBrand("6011")).toBe("Card")
  })
})

describe("finding the first missing thing", () => {
  it("finds nothing when everything is filled in", () => {
    expect(findGaps(READY, ALL, NOW)).toEqual([])
  })

  it("names the partner's birth place, as in the Paper design", () => {
    const form = with_({ partner: { ...READY.partner, birthPlace: "" } })
    const [gap] = findGaps(form, ALL, NOW)
    expect(gap.id).toBe("partner-place")
    expect(gap.section).toBe("birth")
    expect(gap.reason).toBe("Needed to draw Theo's chart")
    expect(payHint(gap)).toBe("Add Theo's birth place to pay")
    expect(lockNote(gap)).toBe("Payment opens once Theo's birth place is added above.")
  })

  it("says your partner when there is no name yet", () => {
    const form = with_({ partner: { name: "", birthDate: "", birthTime: "", birthPlace: "" } })
    const gaps = findGaps(form, ALL, NOW)
    expect(gaps.map((g) => g.id)).toEqual(["partner-name", "partner-date", "partner-place"])
    expect(payHint(gaps[1])).toBe("Add your partner's birth date to pay")
  })

  it("goes in page order: contact, birth, partner, card", () => {
    const form: CheckoutForm = { ...EMPTY_FORM, withPartner: true }
    expect(findGaps(form, ALL, NOW).map((g) => g.id)).toEqual([
      "contact-name",
      "contact-email",
      "me-date",
      "me-place",
      "partner-name",
      "partner-date",
      "partner-place",
      "card-number",
      "card-expiry",
      "card-cvc",
      "card-name",
      "card-postcode",
    ])
  })

  it("leaves birth time optional for both people", () => {
    const form = with_({ me: { ...READY.me, birthTime: "" } })
    expect(findGaps(form, ALL, NOW)).toEqual([])
  })

  it("only asks guide buyers for contact and card", () => {
    const form: CheckoutForm = { ...EMPTY_FORM, contact: READY.contact, card: READY.card }
    expect(findGaps(form, orderNeeds(["guide:leo"]), NOW)).toEqual([])
  })

  it("ignores partner fields when it's just me", () => {
    const form = with_({ withPartner: false, partner: { name: "", birthDate: "", birthTime: "", birthPlace: "" } })
    expect(findGaps(form, ALL, NOW)).toEqual([])
  })

  it("flags an email that doesn't look right", () => {
    const [gap] = findGaps(with_({ contact: { ...READY.contact, email: "maya@" } }), ALL, NOW)
    expect(gap.id).toBe("contact-email")
    expect(gap.kind).toBe("invalid")
    expect(payHint(gap)).toBe("Check your email")
    expect(lockNote(gap)).toBe("Payment opens once your email is fixed above.")
  })

  it("flags a wrong card number in rose words", () => {
    const [gap] = findGaps(with_({ card: { ...READY.card, number: "4242 4242 4242 4241" } }), ALL, NOW)
    expect(gap.kind).toBe("invalid")
    expect(gap.reason).toBe("That card number doesn't look right. Check the last digits.")
    expect(payHint(gap)).toBe("Check your card number")
  })

  it("asks for the expiry date in the Paper words", () => {
    const [gap] = findGaps(with_({ card: { ...READY.card, expiry: "" } }), ALL, NOW)
    expect(payHint(gap)).toBe("Add your card's expiry date")
  })

  it("keeps detail gaps apart from card gaps", () => {
    const form = with_({ card: { ...READY.card, number: "" } })
    expect(findDetailGaps(form, ALL)).toEqual([])
    expect(findGaps(form, ALL, NOW)).toHaveLength(1)
  })
})

describe("section labels", () => {
  it("is to fill in before anything is typed, then needs you, then done", () => {
    const empty: CheckoutForm = { ...EMPTY_FORM }
    expect(sectionStatus(empty, ALL, "contact", false)).toEqual({ state: "todo", left: 2 })
    expect(sectionStatus(with_({ contact: { name: "Maya", email: "" } }), ALL, "contact", false)).toEqual({ state: "needs", left: 1 })
    expect(sectionStatus(READY, ALL, "contact", false)).toEqual({ state: "done", left: 0 })
  })

  it("flags every unfinished section once someone has tried to pay", () => {
    expect(sectionStatus({ ...EMPTY_FORM }, ALL, "contact", true)).toEqual({ state: "needs", left: 2 })
  })

  it("counts partner gaps inside the birth section", () => {
    const form = with_({ partner: { ...READY.partner, birthPlace: "" } })
    expect(sectionStatus(form, ALL, "birth", false)).toEqual({ state: "needs", left: 1 })
  })
})

describe("possessive", () => {
  it("adds an apostrophe s", () => {
    expect(possessive("Theo")).toBe("Theo's")
    expect(possessive("  ")).toBe("your partner's")
  })
})

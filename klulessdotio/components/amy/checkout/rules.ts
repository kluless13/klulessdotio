/**
 * Checkout rules, kept pure so they can be tested: what the order needs, what's still missing,
 * and the words used to ask for it. Demo only: nothing here is sent anywhere.
 */

export type Person = { birthDate: string; birthTime: string; birthPlace: string }
export type Partner = Person & { name: string }
export type Card = { number: string; expiry: string; cvc: string; name: string; postcode: string }

export type CheckoutForm = {
  contact: { name: string; email: string }
  me: Person
  /** Love astrology only: true when the reading is about "me and a partner" */
  withPartner: boolean
  partner: Partner
  card: Card
}

export const EMPTY_FORM: CheckoutForm = {
  contact: { name: "", email: "" },
  me: { birthDate: "", birthTime: "", birthPlace: "" },
  withPartner: false,
  partner: { name: "", birthDate: "", birthTime: "", birthPlace: "" },
  card: { number: "", expiry: "", cvc: "", name: "", postcode: "" },
}

export type Needs = { birth: boolean; partner: boolean }

export type Section = "contact" | "birth" | "card"

export type GapId =
  | "contact-name"
  | "contact-email"
  | "me-date"
  | "me-place"
  | "partner-name"
  | "partner-date"
  | "partner-place"
  | "card-number"
  | "card-expiry"
  | "card-cvc"
  | "card-name"
  | "card-postcode"

export type Gap = {
  id: GapId
  section: Section
  kind: "missing" | "invalid"
  /** How the thing is named in a sentence: "Theo's birth place" */
  thing: string
  /** Shown under the field */
  reason: string
}

/** Readings need birth details; only Love astrology can include a partner */
export function orderNeeds(keys: readonly string[]): Needs {
  return {
    birth: keys.some((key) => key.startsWith("reading:")),
    partner: keys.includes("reading:love"),
  }
}

export function possessive(name: string): string {
  const trimmed = name.trim()
  return trimmed ? `${trimmed}'s` : "your partner's"
}

const filled = (value: string) => value.trim().length > 0
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

const missing = (id: GapId, section: Section, thing: string, reason: string): Gap => ({ id, section, kind: "missing", thing, reason })
const invalid = (id: GapId, section: Section, thing: string, reason: string): Gap => ({ id, section, kind: "invalid", thing, reason })

function contactGaps(form: CheckoutForm): Gap[] {
  const { name, email } = form.contact
  const emailGap = !filled(email)
    ? missing("contact-email", "contact", "your email", "Needed to send your order")
    : EMAIL.test(email.trim())
      ? null
      : invalid("contact-email", "contact", "your email", "That email doesn't look right.")
  return [filled(name) ? null : missing("contact-name", "contact", "your name", "Needed for your order"), emailGap].filter(
    (g): g is Gap => g !== null,
  )
}

function birthGaps(form: CheckoutForm, needs: Needs): Gap[] {
  if (!needs.birth) return []
  const mine = "Needed to draw your chart"
  const me = [
    filled(form.me.birthDate) ? null : missing("me-date", "birth", "your birth date", mine),
    filled(form.me.birthPlace) ? null : missing("me-place", "birth", "your birth place", mine),
  ]
  if (!needs.partner || !form.withPartner) return me.filter((g): g is Gap => g !== null)
  const p = form.partner
  const whose = possessive(p.name)
  const theirs = filled(p.name) ? `Needed to draw ${whose} chart` : "Needed to draw their chart"
  const partner = [
    filled(p.name) ? null : missing("partner-name", "birth", "your partner's name", "Needed for the love reading"),
    filled(p.birthDate) ? null : missing("partner-date", "birth", `${whose} birth date`, theirs),
    filled(p.birthPlace) ? null : missing("partner-place", "birth", `${whose} birth place`, theirs),
  ]
  return [...me, ...partner].filter((g): g is Gap => g !== null)
}

/** Contact and birth details: everything that has to be done before payment opens */
export function findDetailGaps(form: CheckoutForm, needs: Needs): Gap[] {
  return [...contactGaps(form), ...birthGaps(form, needs)]
}

/* ---------- Card ---------- */

export const digits = (value: string) => value.replace(/\D/g, "")

export function formatCardNumber(value: string): string {
  return (
    digits(value)
      .slice(0, 19)
      .match(/.{1,4}/g) ?? []
  ).join(" ")
}

export function formatExpiry(value: string): string {
  const d = digits(value).slice(0, 4)
  return d.length > 2 ? `${d.slice(0, 2)} / ${d.slice(2)}` : d
}

function luhn(number: string): boolean {
  const sum = [...number].reverse().reduce((total, char, i) => {
    const n = Number(char)
    const doubled = i % 2 === 1 ? n * 2 : n
    return total + (doubled > 9 ? doubled - 9 : doubled)
  }, 0)
  return sum % 10 === 0
}

export type CardCheck = "empty" | "incomplete" | "invalid" | "ok"

export function checkCardNumber(value: string): CardCheck {
  const d = digits(value)
  if (!d) return "empty"
  const full = d.startsWith("34") || d.startsWith("37") ? 15 : 16
  if (d.length < full) return "incomplete"
  return luhn(d) ? "ok" : "invalid"
}

/** The well-known test card that a bank declines. Demo only. */
export function isDeclineCard(value: string): boolean {
  return digits(value) === "4000000000000002"
}

export function checkExpiry(value: string, now: Date): CardCheck | "expired" {
  const d = digits(value)
  if (!d) return "empty"
  if (d.length < 4) return "incomplete"
  const month = Number(d.slice(0, 2))
  const year = 2000 + Number(d.slice(2, 4))
  if (month < 1 || month > 12) return "invalid"
  const thisMonth = now.getFullYear() * 12 + now.getMonth()
  return year * 12 + (month - 1) < thisMonth ? "expired" : "ok"
}

export function cardBrand(value: string): "Visa" | "Mastercard" | "Amex" | "Card" {
  const d = digits(value)
  if (d.startsWith("4")) return "Visa"
  if (/^(5[1-5]|2[2-7])/.test(d)) return "Mastercard"
  if (/^3[47]/.test(d)) return "Amex"
  return "Card"
}

function numberGap(value: string): Gap | null {
  const check = checkCardNumber(value)
  if (check === "ok") return null
  if (check === "invalid")
    return invalid("card-number", "card", "your card number", "That card number doesn't look right. Check the last digits.")
  return missing("card-number", "card", "your card number", "")
}

function expiryGap(value: string, now: Date): Gap | null {
  const check = checkExpiry(value, now)
  if (check === "ok") return null
  if (check === "expired") return invalid("card-expiry", "card", "your card's expiry date", "This card has expired.")
  if (check === "invalid") return invalid("card-expiry", "card", "your card's expiry date", "Check the month and year.")
  return missing("card-expiry", "card", "your card's expiry date", "")
}

function cardGaps(card: Card, now: Date): Gap[] {
  const cvc = digits(card.cvc).length >= 3 ? null : missing("card-cvc", "card", "your security code", "")
  const name = filled(card.name) ? null : missing("card-name", "card", "the name on your card", "")
  const postcode = filled(card.postcode) ? null : missing("card-postcode", "card", "your postcode", "")
  return [numberGap(card.number), expiryGap(card.expiry, now), cvc, name, postcode].filter((g): g is Gap => g !== null)
}

/** Everything still missing, in the order it appears on the page */
export function findGaps(form: CheckoutForm, needs: Needs, now: Date): Gap[] {
  return [...findDetailGaps(form, needs), ...cardGaps(form.card, now)]
}

/* ---------- Words ---------- */

/** Under the Pay button. Card gaps sit right above it, so they skip "to pay" (Paper's words). */
export function payHint(gap: Gap): string {
  if (gap.kind === "invalid") return `Check ${gap.thing}`
  return gap.section === "card" ? `Add ${gap.thing}` : `Add ${gap.thing} to pay`
}

export function lockNote(gap: Gap): string {
  return `Payment opens once ${gap.thing} is ${gap.kind === "invalid" ? "fixed" : "added"} above.`
}

/* ---------- Section labels ---------- */

export type SectionState = "todo" | "needs" | "done"

function touched(form: CheckoutForm, section: Section, needs: Needs): boolean {
  if (section === "contact") return filled(form.contact.name) || filled(form.contact.email)
  if (section === "card") return Object.values(form.card).some(filled)
  const partner = needs.partner && form.withPartner ? Object.values(form.partner).some(filled) : false
  return Object.values(form.me).some(filled) || partner
}

/** Done, needs you (with how many things are left), or not started. Nothing is flagged until someone has had a go. */
export function sectionStatus(
  form: CheckoutForm,
  needs: Needs,
  section: Section,
  attempted: boolean,
): { state: SectionState; left: number } {
  const left = findGaps(form, needs, new Date()).filter((gap) => gap.section === section).length
  if (left === 0) return { state: "done", left }
  return { state: attempted || touched(form, section, needs) ? "needs" : "todo", left }
}

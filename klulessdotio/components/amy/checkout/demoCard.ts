/** A test card for showing the whole checkout. Demo only: nothing is charged and nothing leaves the page. */

import { formatCardNumber, formatExpiry, type Card } from "./rules"

export const DEMO_CARD_NUMBER = formatCardNumber("4242424242424242")
export const DEMO_NAME = "Maya Laurent"

/** The card fields, filled in: the contact name goes on the card when there is one */
export function demoCard(contactName: string): Card {
  return {
    number: DEMO_CARD_NUMBER,
    expiry: formatExpiry("1229"),
    cvc: "123",
    name: contactName.trim() || DEMO_NAME,
    postcode: "SW1A 1AA",
  }
}

export function isDemoCard(card: Card): boolean {
  return card.number === DEMO_CARD_NUMBER
}

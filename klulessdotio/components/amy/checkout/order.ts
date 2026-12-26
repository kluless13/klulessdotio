import { findProduct, formatPrice } from "../data/catalog"
import { cardBrand, digits } from "./rules"

/**
 * The order just "paid" for, kept in this browser tab (sessionStorage) so the thank-you page can show it.
 * Demo only: nothing is charged, stored on a server or emailed.
 */

export const ORDER_KEY = "amy-last-order-v1"
export const NOTES_KEY = "amy-notes-v1"

export type Wallet = "Apple Pay" | "Google Pay" | "PayPal"

export type PaidWith = { method: "card"; brand: string; ending: string } | { method: Wallet }

export type OrderItem = { key: string; title: string; price: number }

export type LastOrder = {
  number: number
  items: OrderItem[]
  total: number
  firstName: string
  email: string
  partnerName: string
  paidWith: PaidWith
}

type BuildInput = {
  keys: readonly string[]
  name: string
  email: string
  partnerName: string
  payment: { method: "card"; cardNumber: string } | { method: Wallet }
  number: number
}

export function buildOrder({ keys, name, email, partnerName, payment, number }: BuildInput): LastOrder {
  const items = keys.flatMap((key) => {
    const product = findProduct(key)
    return product ? [{ key, title: product.title, price: product.price }] : []
  })
  const paidWith: PaidWith =
    payment.method === "card"
      ? { method: "card", brand: cardBrand(payment.cardNumber), ending: digits(payment.cardNumber).slice(-4) }
      : { method: payment.method }
  return {
    number,
    items,
    total: items.reduce((sum, item) => sum + item.price, 0),
    firstName: name.trim().split(/\s+/)[0] ?? "",
    email: email.trim(),
    partnerName: partnerName.trim(),
    paidWith,
  }
}

/** A friendly made-up order number for the demo */
export function newOrderNumber(): number {
  return 1000 + Math.floor(Math.random() * 9000)
}

export function paidWithLine(order: LastOrder): string {
  const how = order.paidWith.method === "card" ? `${order.paidWith.brand} ending ${order.paidWith.ending}` : order.paidWith.method
  return `Order ${order.number} · ${formatPrice(order.total)} paid with ${how}`
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value)
}

function isItem(value: unknown): value is OrderItem {
  return isRecord(value) && typeof value.key === "string" && typeof value.title === "string" && typeof value.price === "number"
}

function isPaidWith(value: unknown): value is PaidWith {
  if (!isRecord(value) || typeof value.method !== "string") return false
  return value.method !== "card" || (typeof value.brand === "string" && typeof value.ending === "string")
}

function isOrder(value: unknown): value is LastOrder {
  if (!value || typeof value !== "object") return false
  const o = value as Record<string, unknown>
  return (
    typeof o.number === "number" &&
    Array.isArray(o.items) &&
    o.items.every(isItem) &&
    typeof o.total === "number" &&
    typeof o.email === "string" &&
    typeof o.firstName === "string" &&
    isPaidWith(o.paidWith)
  )
}

export function saveLastOrder(order: LastOrder): void {
  try {
    window.sessionStorage.setItem(ORDER_KEY, JSON.stringify(order))
  } catch {
    // Storage is blocked: the thank-you page will show its "no order" line
  }
}

export function readLastOrder(): LastOrder | null {
  try {
    const raw = window.sessionStorage.getItem(ORDER_KEY)
    const parsed: unknown = raw ? JSON.parse(raw) : null
    return isOrder(parsed) ? parsed : null
  } catch {
    return null
  }
}

type NotesStore = Record<string, Record<string, string>>

function readAllNotes(): NotesStore {
  try {
    const raw = window.localStorage.getItem(NOTES_KEY)
    const parsed: unknown = raw ? JSON.parse(raw) : {}
    return parsed && typeof parsed === "object" ? (parsed as NotesStore) : {}
  } catch {
    return {}
  }
}

/** Notes for Amy on each reading in an order. Saved in this browser only. */
export function readNotes(orderNumber: number): Record<string, string> {
  const notes: unknown = readAllNotes()[String(orderNumber)]
  if (!isRecord(notes)) return {}
  return Object.fromEntries(Object.entries(notes).filter((entry): entry is [string, string] => typeof entry[1] === "string"))
}

export function saveNote(orderNumber: number, key: string, text: string): void {
  const all = readAllNotes()
  const current = readNotes(orderNumber)
  const rest = Object.fromEntries(Object.entries(current).filter(([k]) => k !== key))
  const next = text.trim() ? { ...rest, [key]: text.trim() } : rest
  try {
    window.localStorage.setItem(NOTES_KEY, JSON.stringify({ ...all, [String(orderNumber)]: next }))
  } catch {
    // Storage is blocked: the note lives until the page closes
  }
}

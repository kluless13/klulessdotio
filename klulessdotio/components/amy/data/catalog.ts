import { READINGS } from "./readings"
import { SIGNS } from "./signs"

/** Everything that can go in the bag: the five readings and the twelve guides. */

export type ProductKind = "reading" | "guide"

export type Product = {
  /** Unique across kinds: "reading:love", "guide:aries" */
  key: string
  kind: ProductKind
  title: string
  price: number
  href: string
  /** Small square picture for rows */
  thumb: string
  /** What happens after paying, shown in the cart and checkout */
  delivery: string
}

export const PRODUCTS: readonly Product[] = [
  ...READINGS.map((r) => ({
    key: `reading:${r.id}`,
    kind: "reading" as const,
    title: r.title,
    price: r.price,
    href: r.href,
    thumb: r.glow,
    delivery: "Written for your chart, sent by email",
  })),
  ...SIGNS.map((s) => ({
    key: `guide:${s.id}`,
    kind: "guide" as const,
    title: `${s.name} guide`,
    price: s.price,
    href: s.href,
    thumb: s.glow,
    delivery: "Download straight after paying",
  })),
]

export function findProduct(key: string): Product | undefined {
  return PRODUCTS.find((p) => p.key === key)
}

export function formatPrice(amount: number): string {
  return `$${amount.toLocaleString("en-US")}`
}

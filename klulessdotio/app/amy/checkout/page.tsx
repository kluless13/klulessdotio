import type { Metadata } from "next"
import { CheckoutShell } from "@/components/amy/checkout/CheckoutShell"
import { CheckoutView } from "@/components/amy/checkout/CheckoutView"
import "@/app/amy/styles/cart.css"

export const metadata: Metadata = { title: { absolute: "Checkout · Amy Demure" } }

/** Demo checkout: nothing is charged, stored on a server or emailed. Everything stays in this browser. */
export default function CheckoutPage() {
  return (
    <CheckoutShell back>
      <CheckoutView />
    </CheckoutShell>
  )
}

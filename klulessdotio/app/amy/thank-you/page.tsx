import type { Metadata } from "next"
import { CheckoutShell } from "@/components/amy/checkout/CheckoutShell"
import { ThankYou } from "@/components/amy/thanks/ThankYou"

export const metadata: Metadata = { title: { absolute: "Thank you · Amy Demure" } }

/** After the demo payment. Reads the order kept in this browser tab; nothing was charged or sent. */
export default function ThankYouPage() {
  return (
    <CheckoutShell>
      <ThankYou />
    </CheckoutShell>
  )
}

import Link from "next/link"
import type { ReactNode } from "react"
import { BASE } from "../data/site"
import "@/app/amy/styles/checkout.css"

/** Checkout and thank-you keep it quiet: the sky, the name linking home, and no menu or footer (Paper "Checkout header") */
export function CheckoutShell({ children, back = false }: { children: ReactNode; back?: boolean }) {
  return (
    <div className="amy-page amy-co-page">
      <span className="amy-sky amy-co-sky" aria-hidden="true" />
      <header className="amy-co-header amy-wrap">
        <Link href={BASE} className="amy-logo">
          Amy Demure
        </Link>
        {back ? (
          <Link href={`${BASE}/readings`} className="amy-co-back">
            Keep browsing
          </Link>
        ) : null}
      </header>
      <main className="amy-main">{children}</main>
    </div>
  )
}

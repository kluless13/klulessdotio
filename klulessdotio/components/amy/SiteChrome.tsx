"use client"

import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"
import { BASE } from "./data/site"
import { Header } from "./Header"

/** Pages that draw their own quieter header and sky */
const OWN_CHROME = [`${BASE}/checkout`, `${BASE}/thank-you`]

/** Whether a path uses the shared sky and header. Pure so it can be tested. */
export function usesSiteChrome(pathname: string | null): boolean {
  if (!pathname) return true
  return !OWN_CHROME.some((path) => pathname === path || pathname.startsWith(`${path}/`))
}

/**
 * The sky and header live in the layout, not in each page, so moving between pages never
 * rebuilds them: the stars and the header stay still while only the page below changes.
 */
export function SiteChrome() {
  const pathname = usePathname()
  const floating = useScrolledPast(8)
  if (!usesSiteChrome(pathname)) return null
  const home = pathname === BASE || pathname === `${BASE}/`
  return (
    <>
      <span className={home ? "amy-sky amy-sky-home" : "amy-sky"} aria-hidden="true" />
      {/* The header floats with the page so the bag is always in reach; it takes on glass once the page moves under it */}
      <div className={`amy-header-float${floating ? " is-floating" : ""}`}>
        <Header />
      </div>
    </>
  )
}

/** True once the page has scrolled more than `offset` pixels */
function useScrolledPast(offset: number): boolean {
  const [past, setPast] = useState(false)
  useEffect(() => {
    const check = () => setPast(window.scrollY > offset)
    check()
    window.addEventListener("scroll", check, { passive: true })
    return () => window.removeEventListener("scroll", check)
  }, [offset])
  return past
}

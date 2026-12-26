"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useCallback, useEffect, useRef, useState } from "react"
import { useCart } from "./cart/store"
import { CartDropdown } from "./cart/CartDropdown"
import { BagNotes } from "./cart/BagNotes"
import { useBagArrival } from "./cart/arrival"
import { BASE, NAV_LINKS, isCurrent } from "./data/site"
import { MenuIcon } from "./icons"
import { BagFace, bagClasses } from "./cart/BagFace"
import { MenuSheet } from "./MenuSheet"
import { usePresence } from "./motion/usePresence"
import { closesBag } from "./cart/outside-click"

/** Name, menu pill, bag and Book a reading. The bag opens a dropdown under it; phones get a menu sheet. */
export function Header() {
  const pathname = usePathname()
  const cart = useCart()
  const arrival = useBagArrival()
  const [bagOpen, setBagOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const bagRef = useRef<HTMLDivElement>(null)
  // Both ease out before they unmount (matches the exit animations in cart.css and menu.css)
  const bag = usePresence(bagOpen, 180)
  const menu = usePresence(menuOpen, 200)
  const bagButtonRef = useRef<HTMLButtonElement>(null)

  const closeMenu = useCallback(() => setMenuOpen(false), [])

  const closeBag = useCallback((returnFocus = false) => {
    setBagOpen(false)
    if (returnFocus) bagButtonRef.current?.focus()
  }, [])

  // Close the bag on an outside click or Escape. Adding or removing items elsewhere keeps it open.
  useEffect(() => {
    if (!bagOpen) return
    const onPointer = (event: PointerEvent) => {
      if (closesBag(event.target, bagRef.current)) closeBag()
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeBag(true)
    }
    document.addEventListener("pointerdown", onPointer)
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("pointerdown", onPointer)
      document.removeEventListener("keydown", onKey)
    }
  }, [bagOpen, closeBag])

  // Close everything when the page changes
  useEffect(() => {
    setBagOpen(false)
    setMenuOpen(false)
  }, [pathname])

  const count = cart.length
  const bagLabel = count === 0 ? "Bag, empty" : `Bag, ${count} ${count === 1 ? "item" : "items"}`

  return (
    <header className="amy-header">
      <div className="amy-header-row amy-wrap">
        <Link href={BASE} className="amy-logo">
          Amy Demure
        </Link>

        <nav className="amy-nav" aria-label="Main">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="amy-nav-link"
              aria-current={isCurrent(pathname, link.href) ? "page" : undefined}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="amy-header-actions">
          <div className="amy-bag-wrap" ref={bagRef}>
            <button
              ref={bagButtonRef}
              type="button"
              className={bagClasses(arrival.shownCount, arrival.arriving)}
              aria-label={bagLabel}
              aria-expanded={bagOpen}
              aria-controls="amy-bag-panel"
              onClick={() => setBagOpen((open) => !open)}
            >
              <BagFace count={arrival.shownCount} />
            </button>
            {bag.mounted && <CartDropdown id="amy-bag-panel" closing={bag.closing} onClose={() => closeBag(true)} />}
            <BagNotes open={bagOpen} arrival={arrival} onViewCart={() => setBagOpen(true)} />
          </div>

          <Link href={`${BASE}/readings`} className="amy-btn amy-btn-nebula amy-header-book">
            Book a reading
          </Link>

          <button
            type="button"
            className="amy-icon-btn amy-menu-btn"
            aria-label="Menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(true)}
          >
            <MenuIcon />
          </button>
        </div>
      </div>

      {menu.mounted && (
        <MenuSheet
          closing={menu.closing}
          pathname={pathname}
          bagLabel={bagLabel}
          bagCount={arrival.shownCount}
          bagArriving={arrival.arriving}
          onClose={closeMenu}
          onOpenBag={() => {
            setMenuOpen(false)
            setBagOpen(true)
          }}
        />
      )}
    </header>
  )
}

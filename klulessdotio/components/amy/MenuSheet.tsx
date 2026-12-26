"use client"

import Link from "next/link"
import type { CSSProperties } from "react"
import { useEffect, useRef } from "react"
import { AddToBag } from "./cart/AddToBag"
import { formatPrice } from "./data/catalog"
import { findReading } from "./data/readings"
import { findSign } from "./data/signs"
import { AMY_EMAIL, BASE, NAV_LINKS, SOCIALS, isCurrent } from "./data/site"
import { Glyph } from "./guides/Glyph"
import { BagFace, bagClasses } from "./cart/BagFace"
import { ArrowIcon, CloseIcon, InstagramIcon, TikTokIcon, YouTubeIcon } from "./icons"
import "@/app/amy/styles/menu.css"

const SOCIAL_ICONS = { Instagram: InstagramIcon, TikTok: TikTokIcon, YouTube: YouTubeIcon } as const

/** One line under each menu link (Paper "Phone · Menu open v2") */
const LINK_LINES: Record<string, string> = {
  [`${BASE}/readings`]: "Birth chart, love, tarot and 2027",
  [`${BASE}/guides`]: "One for each sun sign, $25",
  [`${BASE}/about`]: "Amy Demure, Aries sun",
}

const aries = findSign("aries")
const report = findReading("2027")

function LinkThumb({ href }: { href: string }) {
  if (href.endsWith("/readings")) {
    return (
      <span className="amy-sheet-thumb amy-sheet-thumb-reading" aria-hidden="true">
        <img src="/amy/art-birth.webp" alt="" />
      </span>
    )
  }
  if (href.endsWith("/guides") && aries) {
    const glow = { "--glow": `url(${aries.glow})` } as CSSProperties
    return (
      <span className="amy-sheet-thumb amy-sheet-thumb-sign" style={glow} aria-hidden="true">
        <Glyph sign={aries} size={28} strokeWidth={7} />
      </span>
    )
  }
  return (
    <span className="amy-sheet-thumb amy-sheet-thumb-amy" aria-hidden="true">
      <img src="/amy/portrait-amy.webp" alt="" />
    </span>
  )
}

type Props = {
  pathname: string | null
  bagLabel: string
  /** What the header bag shows, so the menu's bag matches it */
  bagCount: number
  bagArriving?: boolean
  closing?: boolean
  onClose: () => void
  onOpenBag: () => void
}

/** Phone menu: a full-screen sheet over the same sky, dimmed evenly so the bar never reads as a separate band. */
export function MenuSheet({ pathname, bagLabel, bagCount, bagArriving = false, closing = false, onClose, onOpenBag }: Props) {
  const closeRef = useRef<HTMLButtonElement>(null)

  // Focus the close button, close on Escape, and stop the page behind from scrolling
  useEffect(() => {
    closeRef.current?.focus()
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose()
    }
    const previous = document.body.style.overflow
    document.body.style.overflow = "hidden"
    document.addEventListener("keydown", onKey)
    return () => {
      document.body.style.overflow = previous
      document.removeEventListener("keydown", onKey)
    }
  }, [onClose])

  return (
    <div className={`amy-sheet${closing ? " is-closing" : ""}`} role="dialog" aria-modal="true" aria-label="Menu">
      <div className="amy-sheet-top">
        <Link href={BASE} className="amy-logo" onClick={onClose}>
          Amy Demure
        </Link>
        <div className="amy-sheet-actions">
          <button type="button" className={bagClasses(bagCount, bagArriving)} aria-label={bagLabel} onClick={onOpenBag}>
            <BagFace count={bagCount} iconSize={20} />
          </button>
          <button ref={closeRef} type="button" className="amy-icon-btn amy-sheet-close" aria-label="Close menu" onClick={onClose}>
            <CloseIcon size={20} />
          </button>
        </div>
      </div>

      <nav className="amy-sheet-links" aria-label="Main">
        {NAV_LINKS.map((link) => (
          <Link key={link.href} href={link.href} onClick={onClose} aria-current={isCurrent(pathname, link.href) ? "page" : undefined}>
            <LinkThumb href={link.href} />
            <span className="amy-sheet-link-text">
              <span className="amy-sheet-link-name">{link.label}</span>
              <span className="amy-sheet-link-line">{LINK_LINES[link.href]}</span>
            </span>
            <ArrowIcon size={20} stroke="#A69FB3" />
          </Link>
        ))}
      </nav>

      {report ? (
        <div className="amy-sheet-feature">
          <img src={report.art} alt="" />
          <Link href={report.href} className="amy-sheet-feature-text" onClick={onClose}>
            <span className="amy-sheet-feature-name">Your 2027 report</span>
            <span className="amy-sheet-feature-line">Month by month · {formatPrice(report.price)}</span>
          </Link>
          <AddToBag productKey={`reading:${report.id}`} size="sm" />
        </div>
      ) : null}

      <div className="amy-sheet-bottom">
        <Link href={`${BASE}/readings`} className="amy-btn amy-btn-nebula amy-btn-block" onClick={onClose}>
          Book a reading
        </Link>
        <div className="amy-sheet-contact">
          <p>
            <span>Questions?</span>
            <a href={`mailto:${AMY_EMAIL}`}>{AMY_EMAIL}</a>
          </p>
          <ul>
            {SOCIALS.map((social) => {
              const Icon = SOCIAL_ICONS[social.name]
              return (
                <li key={social.name}>
                  <a href={social.href} target="_blank" rel="noopener noreferrer" aria-label={`Amy on ${social.name}`}>
                    <Icon size={social.name === "YouTube" ? 22 : 20} />
                  </a>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </div>
  )
}

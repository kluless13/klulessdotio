"use client"

import { motion, useReducedMotion } from "framer-motion"
import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from "react"
import { useOptionalSky } from "@/components/sky/SkyProvider"
import { DEFAULT_SKY, type CardSky } from "@/lib/curve/card/sky"
import { canWriteText, copyImage, copyText, downloadImage, type ShareToast } from "@/lib/curve/shareActions"
import { GROW } from "@/lib/motion"
import type { ShareId } from "@/lib/curve/share"
import { useDismiss } from "./useDismiss"
import { useReturnFocus } from "./useReturnFocus"

/** Builds a card's share menu; the page passes it down so each card only names its id. */
export type ShareFor = (id: ShareId) => ReactNode

type Props = {
  /** The card's PNG on this site, under a given sky. */
  image: (sky: CardSky) => string
  /** The PNG's download name under that sky. */
  file: (sky: CardSky) => string
  /** The page link that reopens this card. It names no sky: the page takes its own from the visitor's. */
  link: string
  /** What "Copy link" says it opens. */
  linkHint?: string
}

const TOAST_MS = 2000
const ITEM = '[role="menuitem"]'

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  )
}

const ShareIcon = () => (
  <Icon>
    <path d="M12 3v12" />
    <path d="M7 8l5-5 5 5" />
    <path d="M5 13v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5" />
  </Icon>
)

/** A toast that clears itself about two seconds after it is set. */
function useToast() {
  const [toast, setToast] = useState<ShareToast | "">("")
  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(""), TOAST_MS)
    return () => clearTimeout(timer)
  }, [toast])
  return { toast, show: setToast }
}

/** Arrow keys, Home and End move between the items; Tab leaves and closes. */
function onMenuKey(e: KeyboardEvent<HTMLDivElement>, close: () => void) {
  const items = [...e.currentTarget.querySelectorAll<HTMLElement>(ITEM)]
  const n = items.length
  const i = items.findIndex((el) => el === document.activeElement)
  const moves: Record<string, number> = { ArrowDown: (i + 1) % n, ArrowUp: (i - 1 + n) % n, Home: 0, End: n - 1 }
  if (e.key === "Tab") return close()
  if (!(e.key in moves) || n === 0) return
  e.preventDefault()
  items[moves[e.key]].focus()
}

type ItemProps = { id: string; icon: ReactNode; label: string; hint: string }

/** An item's icon, name and hint. The name labels the item and the hint describes it, so they are read apart. */
function ItemText({ id, icon, label, hint }: ItemProps) {
  return (
    <>
      {icon}
      <span className="curve-share-text">
        <span id={`${id}-label`} className="curve-share-label">
          {label}
        </span>
        <span id={`${id}-hint`} className="curve-share-hint">
          {hint}
        </span>
      </span>
    </>
  )
}

const named = (id: string) => ({ role: "menuitem", className: "curve-share-item", "aria-labelledby": `${id}-label`, "aria-describedby": `${id}-hint` }) as const

type MenuProps = {
  id: string
  labelledBy: string
  image: string
  file: string
  onImage: () => void
  onDownload: (e: MouseEvent<HTMLAnchorElement>) => void
  onLink: () => void
  onClose: () => void
  linkHint: string
}

/** The three share actions. Focus moves to the first on open. */
function Menu({ id, labelledBy, image, file, onImage, onDownload, onLink, onClose, linkHint }: MenuProps) {
  const reduced = useReducedMotion()
  const box = useRef<HTMLDivElement>(null)
  const base = useId()
  const [copyId, downloadId, linkId] = [`${base}copy`, `${base}download`, `${base}link`]
  useEffect(() => box.current?.querySelector<HTMLElement>(ITEM)?.focus(), [])
  return (
    <motion.div
      ref={box}
      id={id}
      role="menu"
      aria-labelledby={labelledBy}
      className="curve-pop curve-share-menu"
      initial={reduced ? false : { opacity: 0, y: 6, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={GROW}
      onKeyDown={(e) => onMenuKey(e, onClose)}
    >
      <button type="button" {...named(copyId)} onClick={onImage}>
        <ItemText id={copyId} icon={<Icon><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" /></Icon>} label="Copy as image" hint="PNG, ready to paste" />
      </button>
      <a {...named(downloadId)} href={image} download={file} onClick={onDownload}>
        <ItemText id={downloadId} icon={<Icon><path d="M12 4v12" /><path d="M7 11l5 5 5-5" /><path d="M5 20h14" /></Icon>} label="Download PNG" hint="1200 × 675, with date and source" />
      </a>
      <button type="button" {...named(linkId)} onClick={onLink}>
        <ItemText id={linkId} icon={<Icon><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" /><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" /></Icon>} label="Copy link" hint={linkHint} />
      </button>
    </motion.div>
  )
}

/** Shown where the browser can't write to the clipboard: the link, selected, to copy by hand. */
function ManualLink({ link }: { link: string }) {
  const field = useRef<HTMLInputElement>(null)
  useEffect(() => {
    field.current?.focus()
    field.current?.select()
  }, [])
  return (
    <div className="curve-pop curve-share-manual">
      <input ref={field} type="text" readOnly value={link} aria-label="Link to this card" className="curve-num" onFocus={(e) => e.currentTarget.select()} />
    </div>
  )
}

/** The hour and weather the page's sky shows now, or noon and clear until it is ready or where there is no sky. */
function useCardSky(): CardSky {
  const sky = useOptionalSky()
  return sky?.ready ? { hour: sky.hour, weather: sky.weather } : DEFAULT_SKY
}

/**
 * The menu's state and actions. Each action closes the menu and reports through the toast.
 * The PNG follows the sky the page shows at the moment of the click: the handlers are rebuilt on every render, so they hold the latest.
 */
function useShareMenu({ image, file, link }: Props) {
  const [open, setOpen] = useState(false)
  const sky = useCardSky()
  const [manual, setManual] = useState(false)
  const { toast, show } = useToast()
  const close = useCallback(() => {
    setOpen(false)
    setManual(false)
  }, [])
  const ref = useDismiss<HTMLDivElement>(open || manual, close)
  const trigger = useRef<HTMLButtonElement>(null)
  useReturnFocus(open, trigger)
  useReturnFocus(manual, trigger)
  const onImage = () => {
    setOpen(false)
    void copyImage(image(sky), file(sky)).then(show)
  }
  // The link keeps its href and download name, but the click checks the response first so an error page is never saved.
  // The menu closes on the next tick so the link is still in the page while its click runs.
  const onDownload = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault()
    setTimeout(() => setOpen(false), 0)
    void downloadImage(image(sky), file(sky)).then(show)
  }
  const onLink = () => {
    setOpen(false)
    if (!canWriteText()) return setManual(true)
    void copyText(link).then((ok) => (ok ? show("Link copied") : setManual(true)))
  }
  const toggle = () => {
    setManual(false)
    setOpen(!open)
  }
  return { open, manual, toast, ref, trigger, close, toggle, onImage, onDownload, onLink, href: image(sky), name: file(sky) }
}

/** The share button and its menu: copy the card as a PNG, download it, or copy a link that reopens it. */
export function ShareCard({ image, file, link, linkHint = "Opens this card on this date" }: Props) {
  const { open, manual, toast, ref, trigger, close, toggle, onImage, onDownload, onLink, href, name } = useShareMenu({ image, file, link })
  const menuId = useId()
  const triggerId = useId()
  return (
    <div className="curve-share" ref={ref}>
      <button
        ref={trigger}
        id={triggerId}
        type="button"
        className="curve-share-button"
        aria-label="Share"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={toggle}
      >
        <ShareIcon />
      </button>
      {open ? <Menu id={menuId} labelledBy={triggerId} image={href} file={name} onImage={onImage} onDownload={onDownload} onLink={onLink} onClose={close} linkHint={linkHint} /> : null}
      {manual ? <ManualLink link={link} /> : null}
      <p role="status" aria-live="polite" className="curve-share-toast">
        {toast}
      </p>
    </div>
  )
}

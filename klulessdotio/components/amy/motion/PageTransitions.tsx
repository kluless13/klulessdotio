"use client"

import { usePathname, useRouter } from "next/navigation"
import { useEffect, useRef } from "react"
import { transitionFor } from "./transition-target"
import "@/app/amy/styles/motion.css"

/** Gives up waiting for the new page after this long, so a slow load never freezes the screen */
const MAX_WAIT_MS = 2500

type ViewTransitionDocument = Document & { startViewTransition?: (update: () => Promise<void>) => unknown }

/** Set while PageTransitions is mounted: moves to a page with the same calm transition as a link */
let navigateSmoothly: ((href: string) => boolean) | null = null

/**
 * Goes to `href` with a view transition, for moves made in code rather than by a link (e.g. after
 * paying). Returns false when it can't (no support, reduced motion), so the caller navigates plainly.
 */
export function transitionTo(href: string): boolean {
  return navigateSmoothly ? navigateSmoothly(href) : false
}

/**
 * Moves between Amy's pages with the browser's view transitions. The sky and header stay still
 * (they live in the layout), the page below crossfades, and when a guide or reading card is
 * clicked its glyph or artwork glides into its place on the page that opens.
 * Browsers without view transitions, and visitors who ask for less motion, get plain navigation.
 */
export function PageTransitions() {
  const router = useRouter()
  const pathname = usePathname()
  const arrived = useRef<(() => void) | null>(null)

  // The new page has rendered: let the transition play
  useEffect(() => {
    arrived.current?.()
    arrived.current = null
  }, [pathname])

  useEffect(() => {
    const doc = document as ViewTransitionDocument
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)")

    const onClick = (event: MouseEvent) => {
      if (!doc.startViewTransition || reduced.matches) return
      const link = (event.target as Element | null)?.closest?.("a[href]")
      if (!(link instanceof HTMLAnchorElement)) return
      const from = new URL(window.location.href)
      const to = new URL(link.href, from)
      const kind = transitionFor(
        {
          button: event.button,
          modified: event.metaKey || event.ctrlKey || event.shiftKey || event.altKey,
          defaultPrevented: event.defaultPrevented,
          target: link.getAttribute("target"),
          download: link.hasAttribute("download"),
        },
        from,
        to,
      )
      if (kind === "none") return

      // Next's Link skips its own navigation once the click is prevented
      event.preventDefault()
      run(`${to.pathname}${to.search}${to.hash}`, kind === "grow" ? tagSource(link) : [])
    }

    /** Starts the transition and moves to `href`; the new page is captured once it has rendered */
    const run = (href: string, tagged: HTMLElement[]) => {
      // Next may reuse these elements on the new page, so take the names off before it is captured
      const untag = () => tagged.forEach((el) => (el.style.viewTransitionName = ""))
      doc.startViewTransition?.(
        () =>
          new Promise<void>((resolve) => {
            const done = () => {
              window.clearTimeout(timer)
              arrived.current = null
              untag()
              resolve()
            }
            const timer = window.setTimeout(done, MAX_WAIT_MS)
            arrived.current = done
            router.push(href)
          }),
      )
    }

    navigateSmoothly = (href) => {
      if (!doc.startViewTransition || reduced.matches) return false
      run(href, [])
      return true
    }

    // Capture, so this runs before Next's Link handles the click
    document.addEventListener("click", onClick, true)
    return () => {
      document.removeEventListener("click", onClick, true)
      navigateSmoothly = null
    }
  }, [router])

  return null
}

/**
 * Names the clicked card's art (a sign glyph or a reading's artwork) as the piece that glides into
 * the next page's hero, and only that one. Returns what it named so the names can come off again.
 */
function tagSource(link: HTMLAnchorElement): HTMLElement[] {
  const heroes = Array.from(document.querySelectorAll<HTMLElement>("[data-vt-hero-art]"))
  heroes.forEach((hero) => (hero.style.viewTransitionName = "none"))
  const card = link.closest<HTMLElement>("article, [data-vt-card]")
  const art = card?.querySelector<HTMLElement>("[data-vt-art]")
  if (art) art.style.viewTransitionName = "amy-art"
  return art ? [...heroes, art] : heroes
}

/** Rules for page-to-page motion. Pure so they can be tested without a browser. */

const BASE = "/amy"
/** A guide or reading page: the card the visitor clicked grows into its hero */
const DETAIL = /^\/amy\/(guides|readings)\/[^/]+\/?$/

export type TransitionKind = "none" | "fade" | "grow"

type Click = {
  button: number
  modified: boolean
  defaultPrevented: boolean
  target: string | null
  download: boolean
}

/** How a click on a link from `from` to `to` should move. "none" leaves it to the browser and Next. */
export function transitionFor(click: Click, from: URL, to: URL): TransitionKind {
  if (click.defaultPrevented || click.button !== 0 || click.modified || click.download) return "none"
  if (click.target && click.target !== "_self") return "none"
  if (to.origin !== from.origin) return "none"
  if (to.pathname !== BASE && !to.pathname.startsWith(`${BASE}/`)) return "none"
  // Same page: a hash jump or a re-click needs no transition
  if (to.pathname === from.pathname) return "none"
  return DETAIL.test(to.pathname) ? "grow" : "fade"
}

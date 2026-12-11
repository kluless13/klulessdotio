const QUERY = "(prefers-reduced-motion: reduce)"

/**
 * Calls back with the visitor's reduce-motion setting now, and again whenever they change it,
 * so moving things can stop without a reload. Returns a function that stops listening.
 */
export function watchReducedMotion(onChange: (reduced: boolean) => void): () => void {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    onChange(false)
    return () => undefined
  }
  const query = window.matchMedia(QUERY)
  const listener = (event: { matches: boolean }) => onChange(event.matches)
  onChange(query.matches)
  // Safari before 14 only has the older listener methods
  if (typeof query.addEventListener === "function") {
    query.addEventListener("change", listener)
    return () => query.removeEventListener("change", listener)
  }
  query.addListener(listener)
  return () => query.removeListener(listener)
}

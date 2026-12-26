/** True when a press on `target` should close the open bag dropdown. Add/remove buttons carry data-keeps-bag. */
export function closesBag(target: EventTarget | null, bag: Element | null): boolean {
  if (!bag || !(target instanceof Element)) return false
  if (bag.contains(target)) return false
  return !target.closest("[data-keeps-bag]")
}

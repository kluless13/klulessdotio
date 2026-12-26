import type { SectionState } from "./rules"

/** The section label: To fill in, "1 thing left" in amber, Done with a lilac tick, or Optional. Paper: "Checkout · section and payment states". */
export function StateBadge({ state, left = 0, text }: { state: SectionState | "optional"; left?: number; text?: string }) {
  if (state === "done") {
    return (
      <span className="amy-badge amy-badge-done">
        <svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="9" fill="#C9B6F2" />
          <path d="M8 12.2l2.7 2.7l5.3 -5.4" fill="none" stroke="#241B33" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Done
      </span>
    )
  }
  if (state === "needs") {
    return (
      <span className="amy-badge amy-badge-needs">
        <span className="amy-dot amy-dot-amber" aria-hidden="true" />
        {text || `${left} ${left === 1 ? "thing" : "things"} left`}
      </span>
    )
  }
  if (state === "optional") return <span className="amy-badge amy-badge-optional">Optional</span>
  return (
    <span className="amy-badge amy-badge-todo">
      <span className="amy-dot amy-dot-ring" aria-hidden="true" />
      To fill in
    </span>
  )
}

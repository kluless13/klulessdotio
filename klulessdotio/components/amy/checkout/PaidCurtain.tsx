import type { CSSProperties } from "react"
import type { CurtainOrigin } from "./useCheckout"
import "@/app/amy/styles/checkout-paid.css"

/**
 * After a successful payment: the night sky opens out from the button that was pressed, a check
 * draws itself in the middle, and the line below confirms it. The check then glides into the
 * thank-you page's check (a shared view transition named in motion.css).
 */
export function PaidCurtain({ origin }: { origin: CurtainOrigin }) {
  const at = { "--cx": `${origin.x}px`, "--cy": `${origin.y}px` } as CSSProperties
  return (
    <div className="amy-paid" style={at} role="status" aria-live="polite">
      <div className="amy-paid-inner">
        <span className="amy-ty-tick amy-paid-tick" data-vt-tick="">
          <svg
            width="28"
            height="28"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#241B33"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path className="amy-paid-check" d="M5 12.5l4.5 4.5l9.5 -10" pathLength={1} />
          </svg>
        </span>
        <p className="amy-paid-title">Payment received</p>
        <p className="amy-paid-note">Taking you to your order</p>
      </div>
    </div>
  )
}

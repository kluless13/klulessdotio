"use client"

import { useCallback, useId, useRef, useState } from "react"
import { useDismiss } from "@/components/curve/useDismiss"
import { useReturnFocus } from "@/components/curve/useReturnFocus"

/** The "Our calculation" pill. It opens a two-sentence note on the rule; Escape or a click outside closes it. */
export function OurCalc({ share = false }: { share?: boolean }) {
  const [open, setOpen] = useState(false)
  const id = useId()
  const trigger = useRef<HTMLButtonElement>(null)
  const close = useCallback(() => setOpen(false), [])
  const ref = useDismiss<HTMLDivElement>(open, close)
  useReturnFocus(open, trigger)
  return (
    <div className="ix-calc" ref={ref}>
      <button ref={trigger} type="button" className="ix-calc-pill" aria-expanded={open} aria-controls={open ? id : undefined} onClick={() => setOpen((v) => !v)}>
        Our calculation
        <span className="ix-calc-i" aria-hidden="true">
          i
        </span>
      </button>
      {open ? (
        <div id={id} role="note" className="ix-pop ix-calc-note">
          {share ? (
            <p>
              We compare the share in the month before each recession began with the share in its last month. It counts as rising only if the second is higher.
            </p>
          ) : (
            <p>
              We find the highest 3-month average in the 24 months before each recession since 1980, never reaching back past the one before. It only counts if that high isn&apos;t on
              the window&apos;s edge and the series fell at least 3% by the time the recession began.
            </p>
          )}
        </div>
      ) : null}
    </div>
  )
}

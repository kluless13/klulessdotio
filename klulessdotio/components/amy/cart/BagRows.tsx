"use client"

import { useEffect, useRef, useState } from "react"
import { CartItemRow } from "./CartItemRow"
import { RemovedLine } from "./RemovedLine"
import { removeWithUndo, usePendingRemovals } from "./undo"
import { mergeRows } from "./undo-logic"

const GLOW_MS = 1200

/**
 * The bag's items as a list. Removing folds a row into its undo line right where it was;
 * Undo slides it back with a brief lilac glow. Shared by the bag dropdown and checkout.
 */
export function BagRows({
  keys,
  lineFor,
  titleFor,
  variant,
}: {
  keys: readonly string[]
  lineFor: (key: string) => string
  titleFor?: (key: string) => string | undefined
  variant: "drop" | "order"
}) {
  const pendings = usePendingRemovals()
  const [back, setBack] = useState<string | null>(null)
  const [justRemoved, setJustRemoved] = useState<string | null>(null)
  const [arrived, setArrived] = useState<string | null>(null)
  const seen = useRef<readonly string[] | null>(null)
  const listRef = useRef<HTMLUListElement>(null)

  // A new item landing while the list is open glows in, like one brought back by Undo
  useEffect(() => {
    const before = seen.current
    seen.current = keys
    if (!before) return
    const fresh = keys.filter((key) => !before.includes(key) && !pendings.some((p) => p.key === key))
    if (fresh.length > 0) setArrived(fresh[fresh.length - 1])
  }, [keys, pendings])

  useEffect(() => {
    if (!arrived) return
    // In a long bag the new row may sit below the fold of the scrolling list
    listRef.current?.querySelector(`[data-key="${arrived}"]`)?.scrollIntoView({ block: "nearest", behavior: "smooth" })
    const timer = setTimeout(() => setArrived(null), GLOW_MS)
    return () => clearTimeout(timer)
  }, [arrived])

  useEffect(() => {
    if (!back) return
    const timer = setTimeout(() => setBack(null), GLOW_MS)
    // Keep focus in place: on the item that came back
    listRef.current?.querySelector<HTMLElement>(`[data-key="${back}"] a`)?.focus()
    return () => clearTimeout(timer)
  }, [back])

  useEffect(() => {
    if (!justRemoved) return
    listRef.current?.querySelector<HTMLElement>(`[data-removed="${justRemoved}"] .amy-removed`)?.focus()
  }, [justRemoved])

  const remove = (key: string) => {
    removeWithUndo(key)
    setJustRemoved(key)
  }

  const rows = mergeRows(keys, pendings)
  if (rows.length === 0) return null

  return (
    <ul ref={listRef} className={`amy-rows amy-rows-${variant}`}>
      {rows.map((row) =>
        row.kind === "item" ? (
          <li key={row.key}>
            <CartItemRow
              productKey={row.key}
              line={lineFor(row.key)}
              title={titleFor?.(row.key)}
              variant={variant}
              back={back === row.key || arrived === row.key}
              onRemove={remove}
            />
          </li>
        ) : (
          <li key={`removed-${row.pending.key}`} data-removed={row.pending.key}>
            <RemovedLine pending={row.pending} onUndone={setBack} />
          </li>
        ),
      )}
    </ul>
  )
}

import { fmtDay } from "../copy/format"
import { movesLabel, pricedSide, type PricedSide } from "../math"
import { formatNum } from "../num"
import type { ExpectPath, ExpectSlice, Expectations } from "../types"

export type ExpectRow = { label: string; vsFed: string; moves: string; now: boolean }

/** A whole number with its sign: "+32", "−5" (real minus), "0". */
export function signedInt(n: number): string {
  return formatNum(n, "bp").replace(/bp$/, "")
}

const yearTwo = (path: readonly ExpectSlice[]) => path.find((s) => s.key === "y2")

function row(label: string, path: readonly ExpectSlice[] | undefined, now: boolean): ExpectRow[] {
  const slice = path ? yearTwo(path) : undefined
  if (!slice || !Number.isFinite(slice.vsFed)) return []
  return [{ label, vsFed: formatNum(slice.vsFed, "bp"), moves: movesLabel(slice.vsFed), now }]
}

const AGO_WORD: Record<PricedSide, string> = { hike: "hikes priced", cut: "cuts priced", hold: "no change priced" }

/** The year-ago path's chart label word, from year 2 on the same rule as its table row's moves label. Null when year 2 is missing. */
export function agoWord(path: readonly ExpectSlice[]): string | null {
  const vsFed = yearTwo(path)?.vsFed
  return vsFed === undefined || !Number.isFinite(vsFed) ? null : AGO_WORD[pricedSide(vsFed)]
}

/** Year 2 vs the Fed a year ago, at the compare date and now. A row with no path is left out. */
export function expectRows(e: Expectations, asof: string): ExpectRow[] {
  const then: ExpectPath | null = e.then
  return [
    ...row("1 year ago", e.yearAgo?.path, false),
    ...(then ? row(fmtDay(then.day, asof), then.path, false) : []),
    ...row("Now", e.path, true),
  ]
}

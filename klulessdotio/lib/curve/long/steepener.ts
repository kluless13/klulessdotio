import type { CurveCopy } from "../copy"
import { fmtFullDay } from "../copy/format"
import { signedInt } from "../front/expect"
import { STEEPENER_REF } from "../snapshot/sections"
import type { CurveSnapshot, Steepener } from "../types"

export type SteepenerRow = {
  key: "now" | "ref"
  title: string
  dates: string
  fed: string | null
  threeM: string
  thirtyY: string
  warning: boolean
  read: string
}

const signed = (n: number | null): string | null => (n === null || !Number.isFinite(n) ? null : signedInt(n))

function row(key: SteepenerRow["key"], title: string, from: string, to: string, st: Steepener | null, read: string | null): SteepenerRow[] {
  const threeM = signed(st?.threeM ?? null)
  const thirtyY = signed(st?.thirtyY ?? null)
  if (!st || threeM === null || thirtyY === null || !read) return []
  return [{ key, title, dates: `${fmtFullDay(from)} to ${fmtFullDay(to)}`, fed: signed(st.fedMid), threeM, thirtyY, warning: st.warning, read }]
}

/** The live compare window, then the fixed 2024 example. A row with no data or no read is left out. */
export function steepenerRows(s: CurveSnapshot, copy: CurveCopy): SteepenerRow[] {
  return [
    ...row("now", "Now", s.compare, s.asof, s.steepener, copy.steepenerNow),
    ...row("ref", "Teaching example", STEEPENER_REF.from, STEEPENER_REF.to, s.steepenerRef, copy.steepenerRef),
  ]
}

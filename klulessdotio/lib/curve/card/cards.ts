import { describeBlock, resolveBlock, spanText } from "../blockView"
import { finite, fmtDay, fmtFullDay } from "../copy/format"
import type { Loaded } from "../load"
import { blocks, segmentOf, TENOR_YEARS } from "../math"
import { formatNum } from "../num"
import { presetCuts } from "../tenor"
import type { SliceKey, Tenor } from "../types"
import { frame } from "./signals"
import type { Bar, CardContent } from "./types"

const SLICE_LABELS: Record<SliceKey, string> = { next: "Next", m1to3: "1–3M", m3to6: "3–6M", m6to12: "6–12M", y2: "Year 2", y3: "Year 3" }
const TENORS = Object.keys(TENOR_YEARS) as Tenor[]

const finiteBars = (bars: readonly Bar[]): Bar[] => bars.filter((b) => finite(b.value))

/** What the curve has priced for the Fed: the headline, the meeting chip and the path against the Fed today. */
export function expectCard({ snapshot, copy }: Loaded): CardContent | null {
  const e = snapshot.expectations
  if (!e || !copy.expectHeadline) return null
  const bars = finiteBars(e.path.map((s) => ({ label: SLICE_LABELS[s.key], value: s.vsFed, tone: "front" as const })))
  return {
    ...frame(snapshot.asof),
    tone: "front",
    title: "What the market expects",
    chip: copy.meetingChip,
    value: copy.expectHeadline,
    caption: copy.expectSub,
    read: copy.fedPricing,
    note: "Forward rates vs the Fed midpoint, bp",
    visual: { kind: "bars", bars },
  }
}

/** The curve move: the 2s10s change as the headline, every tenor's change as bars. */
export function moveCard({ snapshot, copy }: Loaded): CardContent | null {
  const spread = snapshot.move.spreads["2s10s"]
  if (!finite(spread.change)) return null
  const bars = finiteBars(TENORS.map((t) => ({ label: t, value: snapshot.move.changes[t], tone: segmentOf(TENOR_YEARS[t]) })))
  return {
    ...frame(snapshot.asof),
    tone: "front",
    title: copy.moveTitle ?? "Curve move",
    chip: null,
    value: formatNum(spread.change, "bp"),
    caption: `2s10s change since ${fmtDay(snapshot.compare, snapshot.asof)}`,
    read: copy.moveRead,
    note: `Change by tenor since ${fmtFullDay(snapshot.compare)}, bp`,
    visual: { kind: "bars", bars },
  }
}

/** The steepener watch for the live window: the Fed, the 3M bill and the 30Y. */
export function steepenerCard({ snapshot, copy }: Loaded): CardContent | null {
  const st = snapshot.steepener
  if (!finite(st.thirtyY)) return null
  const bars = finiteBars([
    ...(st.fedMid === null ? [] : [{ label: "Fed", value: st.fedMid, tone: "front" as const }]),
    { label: "3M bill", value: st.threeM, tone: "front" },
    { label: "30Y", value: st.thirtyY, tone: "long" },
  ])
  return {
    ...frame(snapshot.asof),
    tone: "long",
    title: "Steepener watch",
    chip: st.warning ? "Warning" : "No warning",
    value: formatNum(st.thirtyY, "bp"),
    caption: `30Y change since ${fmtDay(snapshot.compare, snapshot.asof)}`,
    read: copy.steepenerNow,
    note: `Change since ${fmtFullDay(snapshot.compare)}, bp`,
    visual: { kind: "bars", bars },
  }
}

/** The chain of blocks for the query's preset and cuts, with the selected block as the headline. */
export function blocksCard({ snapshot, query }: Loaded): CardContent | null {
  const plan = presetCuts(query.preset, query.cuts)
  const list = blocks(snapshot.curve, plan.cuts, plan.smooth).filter((b) => finite(b.rate))
  const chosen = resolveBlock(list, query.blk)
  if (!chosen) return null
  const spot = TENORS.filter((t) => finite(snapshot.curve[t])).map((t) => ({ years: TENOR_YEARS[t], rate: snapshot.curve[t] }))
  return {
    ...frame(snapshot.asof),
    tone: chosen.segment,
    title: "Blocks",
    chip: null,
    value: formatNum(chosen.rate, "pct"),
    caption: `${chosen.name} · ${spanText(chosen)}`,
    read: describeBlock(chosen),
    note: "Forward rates chained from spot yields",
    visual: {
      kind: "chain",
      selected: chosen.name,
      blocks: list.map((b) => ({ name: b.name, from: b.from, to: b.to, rate: b.rate, tone: b.segment })),
      spot,
    },
  }
}

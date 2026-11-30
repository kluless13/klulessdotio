import { addDays } from "../dates"
import { forward, movesLabel } from "../math"
import type { ExpectPath, ExpectSlice, Expectations, FedPath, SeriesId, SliceKey, StirRow } from "../types"
import type { Ctx } from "./context"

type SliceDef = { key: SliceKey; a: SeriesId | null; b: SeriesId; from: number; to: number }
const SLICES: SliceDef[] = [
  { key: "next", a: null, b: "DGS1MO", from: 0, to: 1 / 12 },
  { key: "m1to3", a: "DGS1MO", b: "DGS3MO", from: 1 / 12, to: 0.25 },
  { key: "m3to6", a: "DGS3MO", b: "DGS6MO", from: 0.25, to: 0.5 },
  { key: "m6to12", a: "DGS6MO", b: "DGS1", from: 0.5, to: 1 },
  { key: "y2", a: "DGS1", b: "DGS2", from: 1, to: 2 },
  { key: "y3", a: "DGS2", b: "DGS3", from: 2, to: 3 },
]
const HEADLINE_SLICE = 3
const STIR_FROM = "2015-01"
// Twelve monthly samples of the Fed midpoint across the year after each month end.
const STIR_OFFSETS = Array.from({ length: 12 }, (_, i) => 15 + 30 * i)

export function expectPath(ctx: Ctx, day: string): ExpectPath | null {
  const mid = ctx.fedMid(day)
  if (mid === null) return null
  const path: ExpectSlice[] = []
  for (const s of SLICES) {
    const yb = ctx.at(s.b, day)
    const ya = s.a === null ? 0 : ctx.at(s.a, day)
    if (yb === null || ya === null) return null
    const rate = s.a === null ? yb : forward(ya, s.from, yb, s.to)
    path.push({ key: s.key, from: s.from, to: s.to, rate, vsFed: (rate - mid) * 100 })
  }
  return { day, fedMid: mid, path }
}

export function expectations(ctx: Ctx, compare: string, yearAgo: string): Expectations | null {
  const now = expectPath(ctx, ctx.asof)
  if (now === null) return null
  return {
    headline: movesLabel(now.path[HEADLINE_SLICE].vsFed),
    fedMid: now.fedMid,
    path: now.path,
    then: expectPath(ctx, compare),
    yearAgo: expectPath(ctx, yearAgo),
  }
}

export function fedPath(ctx: Ctx, meetings: string[]): FedPath | null {
  const mid = ctx.fedMid(ctx.asof)
  const oneY = ctx.at("DGS1", ctx.asof)
  const twoY = ctx.at("DGS2", ctx.asof)
  if (mid === null || oneY === null || twoY === null) return null
  const oneYOneY = forward(oneY, 1, twoY, 2)
  const within = (days: number) => meetings.filter((m) => m > ctx.asof && m <= addDays(ctx.asof, days)).length
  return {
    oneY,
    oneYOneY,
    oneYVsFed: (oneY - mid) * 100,
    oneYOneYVsFed: (oneYOneY - mid) * 100,
    meetings1y: within(365),
    meetings2y: within(730),
  }
}

// Last curve day of each month from 2015.
function monthEnds(days: string[]): string[] {
  const ends = new Map<string, string>()
  for (const d of days) if (d.slice(0, 7) >= STIR_FROM) ends.set(d.slice(0, 7), d)
  return [...ends.values()]
}

// Priced = 1Y minus Fed mid; delivered = mean Fed mid over the next year minus Fed mid; unknown until a year has passed.
export function stir(ctx: Ctx): StirRow[] | null {
  const rows: StirRow[] = []
  for (const day of monthEnds(ctx.days)) {
    const mid = ctx.fedMid(day)
    const oneY = ctx.at("DGS1", day)
    if (mid === null || oneY === null) continue
    const priced = (oneY - mid) * 100
    const month = day.slice(0, 7)
    if (addDays(day, 365) > ctx.asof) {
      rows.push({ month, priced, delivered: null, surprise: null })
      continue
    }
    const mids = STIR_OFFSETS.map((k) => ctx.fedMid(addDays(day, k))!)
    const delivered = (mids.reduce((s, v) => s + v, 0) / mids.length - mid) * 100
    rows.push({ month, priced, delivered, surprise: delivered - priced })
  }
  return rows.length === 0 ? null : rows
}

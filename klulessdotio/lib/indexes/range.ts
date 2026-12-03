import { addMonths, monthsBetween } from "./months"
import type { Recession } from "./recessions"

export type Preset = "5y" | "10y" | "20y" | "all"
export type Range = { preset: Preset | "custom"; from: string; to: string }
export type Pill = { label: string; from: string; to: string }

const YEARS: Record<Exclude<Preset, "all">, number> = { "5y": 5, "10y": 10, "20y": 20 }
const MONTH = /^(\d{4})-(0[1-9]|1[0-2])$/
const MIN_CUSTOM = 12
const AROUND = 24
const PILLS: { label: string; year: string }[] = [
  { label: "1990", year: "1990" },
  { label: "2001", year: "2001" },
  { label: "2008", year: "2008" },
  { label: "Covid", year: "2020" },
]

const length = (first: string, last: string) => monthsBetween(first, last) + 1
const later = (a: string, b: string) => (a > b ? a : b)
const earlier = (a: string, b: string) => (a < b ? a : b)

/** Presets the series is longer than, plus "all". */
export function presetsFor(first: string, last: string): Preset[] {
  const fits = (Object.keys(YEARS) as (keyof typeof YEARS)[]).filter((p) => length(first, last) > YEARS[p] * 12)
  return [...fits, "all"]
}

export const defaultPreset = (first: string, last: string): Preset => (presetsFor(first, last).includes("20y") ? "20y" : "all")

function presetRange(preset: Preset, first: string, last: string): Range {
  const from = preset === "all" ? first : later(first, addMonths(last, -(YEARS[preset] * 12 - 1)))
  return { preset, from, to: last }
}

function validCustom(from: string | undefined, to: string | undefined, first: string, last: string): from is string {
  if (!from || !to || !MONTH.test(from) || !MONTH.test(to)) return false
  return from >= first && to <= last && monthsBetween(from, to) >= MIN_CUSTOM
}

/** Reads `?range=` (and `from`, `to` for custom) against the series' first and last months. Anything invalid gives the default. */
export function parseRange(params: { range?: string; from?: string; to?: string }, first: string, last: string): Range {
  const { range, from, to } = params
  if (range === "custom" && validCustom(from, to, first, last)) return { preset: "custom", from, to: to as string }
  const offered = presetsFor(first, last)
  const preset = offered.find((p) => p === range) ?? defaultPreset(first, last)
  return presetRange(preset, first, last)
}

/** The query string for a range: empty for the series' default preset (pass `defaultPreset(first, last)`). */
export function rangeQuery(range: Range, fallback: Preset): string {
  if (range.preset === "custom") return `?${new URLSearchParams({ range: "custom", from: range.from, to: range.to })}`
  return range.preset === fallback ? "" : `?range=${range.preset}`
}

/** "Jump to" shortcuts: two years either side of each recession the series fully covers, clipped to its ends. */
export function jumpPills(recs: Recession[], first: string, last: string): Pill[] {
  return PILLS.flatMap(({ label, year }) => {
    const r = recs.find((x) => x.label === year)
    if (!r || r.peak < first || r.trough > last) return []
    return [{ label, from: later(first, addMonths(r.peak, -AROUND)), to: earlier(last, addMonths(r.trough, AROUND)) }]
  })
}

import { z } from "zod"
import { blockName, TENOR_YEARS } from "./math"
import { roundAway, roundTo } from "./num"
import type { Preset } from "./query"

/** The shortest and longest cut: any tenor from 1M to 29Y. The URL parser uses the same bounds. */
export const MIN_CUT = 1 / 12
export const MAX_CUT = 29
const LAST = 30
const EPS = 1e-9

export const CLASSIC_CUTS: readonly number[] = [1, 2, 5, 10, LAST]
export const TENOR_CUTS: readonly number[] = Object.values(TENOR_YEARS)
export const YEARLY_CUTS: readonly number[] = Array.from({ length: LAST }, (_, i) => i + 1)

export const sameYears = (a: number, b: number): boolean => Math.abs(a - b) < EPS

/** "1M", "6M", "1Y", "1.5Y": the label a cut at this many years gets. */
export const tenorLabel = (years: number): string => blockName(0, years)

const MONTHS_PER_YEAR = 12
const YEAR_PLACES = 2

/** The cut grid: whole months under 1Y, else hundredths of a year. */
export const snapYears = (raw: number): number =>
  raw < 1 ? roundAway(raw * MONTHS_PER_YEAR) / MONTHS_PER_YEAR : roundTo(raw, YEAR_PLACES)

export type ParsedTenor = { ok: true; years: number } | { ok: false; error: string }

/** "1M to 29Y", built from the bounds. */
export const CUT_RANGE = `${tenorLabel(MIN_CUT)} to ${tenorLabel(MAX_CUT)}`
const RANGE_ERROR = `Pick a tenor from ${CUT_RANGE}.`
const FORMAT_ERROR = "Type a tenor such as 7 or 18M."
const PATTERN = /^(\d+(?:\.\d+)?)\s*(m|mo|months?|y|yrs?|years?)?$/
const yearsSchema = z.number().finite().min(MIN_CUT - EPS).max(MAX_CUT + EPS)

/** Reads "7", "7Y", "6m" or "18 months" as years. Months must be whole; years keep two decimals. */
export function parseTenor(text: string): ParsedTenor {
  const match = PATTERN.exec(text.trim().toLowerCase())
  if (!match) return { ok: false, error: FORMAT_ERROR }
  const amount = Number(match[1])
  const inMonths = match[2]?.startsWith("m") ?? false
  if (inMonths && !Number.isInteger(amount)) return { ok: false, error: FORMAT_ERROR }
  const raw = inMonths ? amount / MONTHS_PER_YEAR : amount
  if (!yearsSchema.safeParse(raw).success) return { ok: false, error: RANGE_ERROR }
  const years = snapYears(raw)
  return years < MIN_CUT - EPS ? { ok: false, error: RANGE_ERROR } : { ok: true, years }
}

/** The cuts a preset draws, ending at 30Y, and whether they sit on the smoothed curve. Custom with no cuts falls back to Classic. */
export function presetCuts(preset: Preset, cuts: readonly number[]): { cuts: number[]; smooth: boolean } {
  if (preset === "tenor") return { cuts: [...TENOR_CUTS], smooth: false }
  if (preset === "yearly") return { cuts: [...YEARLY_CUTS], smooth: true }
  if (preset === "custom" && cuts.length > 0) return { cuts: [...cuts, LAST], smooth: false }
  return { cuts: [...CLASSIC_CUTS], smooth: false }
}

/** The cuts shown as chips: everything but the 30Y end. */
export function chipCuts(preset: Preset, cuts: readonly number[]): number[] {
  return presetCuts(preset, cuts).cuts.filter((c) => !sameYears(c, LAST))
}

/** Adds a cut to the chips, sorted and without repeats. */
export function withCut(cuts: readonly number[], cut: number): number[] {
  return cuts.some((c) => sameYears(c, cut)) ? [...cuts] : [...cuts, cut].sort((a, b) => a - b)
}

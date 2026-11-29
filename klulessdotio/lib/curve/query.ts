import { addDays } from "./dates"
import { floorIndex } from "./snapshot/context"
import { MAX_CUT, MIN_CUT } from "./tenor"
import type { Vs } from "./types"

export type Preset = "classic" | "tenor" | "yearly" | "custom"
export type Seg = "front" | "belly" | "long"
export type Fe = "3m" | "ytd" | "2y" | "10y" | { from: string; to: string }
export type CurveQuery = { asof: string; vs: Vs; preset: Preset; cuts: number[]; seg: Seg; fe: Fe }
export type QueryParams = Record<string, string | string[] | undefined>

const NAMED_VS = ["1w", "1m", "3m", "ytd", "1y", "5y"] as const
const PRESETS: readonly Preset[] = ["classic", "tenor", "yearly", "custom"]
const SEGS: readonly Seg[] = ["front", "belly", "long"]
const FES = ["3m", "ytd", "2y", "10y"] as const
const EPS = 1e-9

const first = (v: string | string[] | undefined): string | undefined => (Array.isArray(v) ? v[0] : v)

// A real calendar day in YYYY-MM-DD form; "2026-02-31" is not one.
function isDay(s: string | undefined): s is string {
  return s !== undefined && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(`${s}T00:00:00Z`)) && addDays(s, 0) === s
}

function pick<T extends string>(raw: string | undefined, allowed: readonly T[], fallback: T): T {
  return allowed.find((a) => a === raw) ?? fallback
}

function parseAsof(raw: string | undefined, latest: string, days?: readonly string[]): string {
  if (!isDay(raw)) return latest
  if (raw >= latest) return latest
  if (!days) return raw
  const i = floorIndex(days as string[], raw)
  return i < 0 ? latest : days[i]
}

function parseVs(raw: string | undefined, asof: string): Vs {
  const named = NAMED_VS.find((v) => v === raw)
  if (named) return named
  return isDay(raw) && raw < asof ? { date: raw } : "3m"
}

function parseCuts(raw: string | undefined): number[] {
  if (!raw) return []
  const nums = raw
    .split(",")
    .map((s) => (s.trim() === "" ? NaN : Number(s)))
    .filter((n) => Number.isFinite(n) && n >= MIN_CUT - EPS && n <= MAX_CUT)
  return [...new Set(nums)].sort((a, b) => a - b)
}

function parseFe(raw: string | undefined): Fe {
  const named = FES.find((f) => f === raw)
  if (named) return named
  const [from, to] = (raw ?? "").split("..")
  return isDay(from) && isDay(to) && from < to ? { from, to } : "ytd"
}

export function parseQuery(params: QueryParams, latest: string, days?: readonly string[]): CurveQuery {
  const asof = parseAsof(first(params.asof), latest, days)
  return {
    asof,
    vs: parseVs(first(params.vs), asof),
    preset: pick(first(params.preset), PRESETS, "classic"),
    cuts: parseCuts(first(params.cut)),
    seg: pick(first(params.seg), SEGS, "front"),
    fe: parseFe(first(params.fe)),
  }
}

/** Query string without the leading "?"; defaults are left out. asof is written only when latest is given and differs. */
export function toQuery(state: CurveQuery, latest?: string): string {
  const out = new URLSearchParams()
  if (latest !== undefined && state.asof !== latest) out.set("asof", state.asof)
  if (state.vs !== "3m") out.set("vs", typeof state.vs === "object" ? state.vs.date : state.vs)
  if (state.preset !== "classic") out.set("preset", state.preset)
  if (state.cuts.length > 0) out.set("cut", state.cuts.join(","))
  if (state.seg !== "front") out.set("seg", state.seg)
  if (state.fe !== "ytd") out.set("fe", typeof state.fe === "object" ? `${state.fe.from}..${state.fe.to}` : state.fe)
  return out.toString().replace(/%2C/g, ",")
}

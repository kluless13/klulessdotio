import raw from "./records.json"

/** The five stages of evidence from the research, from weakest to strongest claim about real work. */
export const STAGES = [
  { key: "offer", label: "Offer or target", note: "A recruiting ad, tender or programme target. No delivered work assumed." },
  { key: "deal", label: "Signed deal or award", note: "Named counterparties and scope. No invoices or actual hours assumed." },
  { key: "output", label: "Accepted output", note: "A receipt, report or issuer statement that work was delivered." },
  { key: "operating", label: "Operating system", note: "Robots or remote operators doing repeat tasks in live settings." },
  { key: "outcomes", label: "Worker outcomes", note: "Staffing, earnings or hours before and after." },
] as const

export type StageKey = (typeof STAGES)[number]["key"]
export type Basis = "site" | "hq" | "study" | null

export type Source = { label: string; url: string }

export type Place = {
  label: string
  country: string
  lat: number
  lon: number
  precision: "city" | "region" | "country"
  x: number
  y: number
}

export type MapRecord = {
  id: string
  group: "case" | "labor"
  title: string
  evidence: string
  when: string | null
  where?: string | null
  geography?: string | null
  supplier?: string | null
  buyer?: string | null
  documents: string
  unknown: string | null
  stage: StageKey
  from: string[]
  to: string[]
  basis: Basis
  placeNote: string | null
  sources: Source[]
}

export type RightsRecord = { id: string; title: string; relation: string; documents: string; unknown: string; sources: Source[] }
export type Finding = { finding: string; supports: string; notShown: string }

export type MapData = {
  reviewed: string
  places: Record<string, Place>
  records: MapRecord[]
  rights: RightsRecord[]
  readout: Finding[]
  arcs: Record<string, string>
}

export const DATA = raw as unknown as MapData

export const COUNTRY_NAMES: Record<string, string> = {
  ARE: "United Arab Emirates",
  AUS: "Australia",
  CAN: "Canada",
  CHE: "Switzerland",
  CHL: "Chile",
  CHN: "China",
  COL: "Colombia",
  DEU: "Germany",
  DNK: "Denmark",
  ESP: "Spain",
  FRA: "France",
  GBR: "United Kingdom",
  IDN: "Indonesia",
  IND: "India",
  ISR: "Israel",
  JPN: "Japan",
  KOR: "South Korea",
  PHL: "Philippines",
  USA: "United States",
  VEN: "Venezuela",
  VNM: "Vietnam",
}

export const BASIS_NOTE: Record<Exclude<Basis, null>, string> = {
  site: "The source names this place.",
  hq: "Placed at a head office. The source doesn't say where the work happened.",
  study: "Where the study's sample sits.",
}

export function stageLabel(key: StageKey): string {
  return STAGES.find((s) => s.key === key)?.label ?? key
}

/** Every place a record touches, supplier side first. */
export function placesOf(record: MapRecord): string[] {
  return [...new Set([...record.from, ...record.to])]
}

/** Countries a record touches, in the order its places appear. */
export function countriesOf(record: MapRecord, places: Record<string, Place> = DATA.places): string[] {
  return [...new Set(placesOf(record).map((k) => places[k].country))]
}

export function recordsAtPlace(records: readonly MapRecord[], key: string): MapRecord[] {
  return records.filter((r) => r.from.includes(key) || r.to.includes(key))
}

export function recordsInCountry(records: readonly MapRecord[], iso: string, places: Record<string, Place> = DATA.places): MapRecord[] {
  return records.filter((r) => countriesOf(r, places).includes(iso))
}

export function filterByStage(records: readonly MapRecord[], stages: ReadonlySet<StageKey>): MapRecord[] {
  return records.filter((r) => stages.has(r.stage))
}

/** Places with at least one record, with their counts, biggest first so small pins draw on top. */
export function placeCounts(records: readonly MapRecord[]): { key: string; count: number }[] {
  const counts = new Map<string, number>()
  for (const r of records) for (const k of placesOf(r)) counts.set(k, (counts.get(k) ?? 0) + 1)
  return [...counts].map(([key, count]) => ({ key, count })).sort((a, b) => b.count - a.count || a.key.localeCompare(b.key))
}

/** Arc keys ("from>to") for the given records, skipping same-place pairs. */
export function arcsOf(records: readonly MapRecord[]): string[] {
  const keys = new Set<string>()
  for (const r of records) for (const a of r.from) for (const b of r.to) if (a !== b) keys.add(`${a}>${b}`)
  return [...keys]
}

export function unplaced(records: readonly MapRecord[]): MapRecord[] {
  return records.filter((r) => placesOf(r).length === 0)
}

/** Records grouped by country for the full index, countries by record count. Unplaced records are left out. */
export function byCountry(records: readonly MapRecord[], places: Record<string, Place> = DATA.places): { iso: string; name: string; records: MapRecord[] }[] {
  const groups = new Map<string, MapRecord[]>()
  for (const r of records) for (const iso of countriesOf(r, places)) groups.set(iso, [...(groups.get(iso) ?? []), r])
  return [...groups]
    .map(([iso, rs]) => ({ iso, name: COUNTRY_NAMES[iso] ?? iso, records: rs }))
    .sort((a, b) => b.records.length - a.records.length || a.name.localeCompare(b.name))
}

/** Pin radius in map units: area grows with the count, so 9 records reads as three times as wide as 1. */
export function pinRadius(count: number): number {
  return 3 + Math.sqrt(count) * 2.2
}

/** "Metro Manila to United States", "Seoul", or null when the record has no place. */
export function routeLabel(record: MapRecord, places: Record<string, Place> = DATA.places): string | null {
  const names = (keys: string[]) => keys.map((k) => places[k].label).join(", ")
  const from = names(record.from)
  const to = names(record.to)
  if (from && to) return from === to ? from : `${from} to ${to}`
  return from || to || null
}

/** A record or pay-and-rights note by id, as a title and its first source, for citing in short answers. */
export function citeOf(id: string, data: MapData = DATA): { id: string; title: string; source: Source } | null {
  const hit = data.records.find((r) => r.id === id) ?? data.rights.find((r) => r.id === id)
  return hit && hit.sources[0] ? { id, title: hit.title, source: hit.sources[0] } : null
}

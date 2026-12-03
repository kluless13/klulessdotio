import { INDEXES } from "./catalogue"
import type { Headline } from "./headline"
import type { Lead } from "./leads"
import type { ScoreRow } from "./load"

const DAY_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

/** How many recessions a lead index called, out of the ones its data covers. */
export function called(leads: readonly Lead[]): { count: number; covered: number } {
  const covered = leads.filter((l) => l.result !== "no data")
  return { count: covered.filter((l) => l.result === "lead").length, covered: covered.length }
}

/** The scoreboard's columns: every recession any row was scored against, oldest first. */
export function scoreYears(rows: readonly ScoreRow[]): string[] {
  const recs = rows.flatMap((row) => [...(row.leads ?? []), ...(row.moves ?? [])].map((x) => x.recession))
  const byStart = new Map(recs.map((r) => [r.start, r.label]))
  return [...byStart.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([, label]) => label)
}

/** "6 to 18 mo", "7 mo", or null when nothing counted. */
export function leadRange(leads: readonly Lead[]): string | null {
  const months = leads.flatMap((l) => (l.result === "lead" && l.months !== null ? [l.months] : []))
  if (months.length === 0) return null
  const lo = Math.min(...months)
  const hi = Math.max(...months)
  return lo === hi ? `${lo} mo` : `${lo} to ${hi} mo`
}

/** Right-hand notes for the side list: live counts for lead indexes and the Sahm reading, static notes from the catalogue for the rest. */
export function listNotes(rows: readonly ScoreRow[], sahm: Headline): Record<string, string> {
  const notes: Record<string, string> = {}
  for (const def of INDEXES) if (def.listNote) notes[def.slug] = def.listNote
  for (const row of rows) {
    if (row.rose) notes[row.slug] = `rose ${row.rose.rose} of ${row.rose.total}`
    else if (row.leads) {
      const { count, covered } = called(row.leads)
      notes[row.slug] = `${count} of ${covered}`
    }
  }
  if (sahm) notes.sahm = sahm.value
  return notes
}

/** Indexes, not counting the yardstick, that draw live data. */
export const LIVE_COUNT = INDEXES.filter((def) => def.tier !== "yardstick" && def.panels.length > 0).length

/** Folk indexes on the page, not counting the yardstick. */
export const INDEX_COUNT = INDEXES.filter((def) => def.tier !== "yardstick").length

/** "3 Dec 2026", in UTC so server and client agree. */
export const fmtDay = (date: Date) => `${date.getUTCDate()} ${DAY_MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear()}`

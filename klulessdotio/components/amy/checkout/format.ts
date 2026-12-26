import type { Gap } from "./rules"

/** Dates and times for the folded birth details summary: "14 April 1996, 06:40 am" */

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]

export function formatBirthDate(value: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return value
  const [, year, month, day] = match
  const name = MONTHS[Number(month) - 1]
  return name ? `${Number(day)} ${name} ${year}` : value
}

export function formatBirthTime(value: string): string {
  const match = /^(\d{2}):(\d{2})/.exec(value)
  if (!match) return value
  const hours = Number(match[1])
  const twelve = hours % 12 === 0 ? 12 : hours % 12
  return `${String(twelve).padStart(2, "0")}:${match[2]} ${hours < 12 ? "am" : "pm"}`
}

export function formatBorn(date: string, time: string): string {
  const day = formatBirthDate(date)
  return time ? `${day}, ${formatBirthTime(time)}` : `${day}, time not known`
}

/** Next to the Save button while something is missing: "Add your birth date and place to save" */
export function saveHint(birthDate: string, birthPlace: string): string {
  const missing = [birthDate.trim() ? "" : "date", birthPlace.trim() ? "" : "place"].filter(Boolean)
  return missing.length ? `Add your birth ${missing.join(" and ")} to save` : ""
}

/** The contact label while something is missing, so the next step is named: "Add your name and email", "Check your email" (once it has been left) */
export function contactNext(gaps: readonly Gap[], showInvalid = true): string {
  const wrong = gaps.find((gap) => gap.kind === "invalid")
  if (wrong && showInvalid) return `Check ${wrong.thing}`
  const things = gaps.map((gap) => gap.thing.replace(/^your /, ""))
  return things.length ? `Add your ${things.join(" and ")}` : ""
}

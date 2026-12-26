/**
 * Pure date helpers for the birth date picker. Values stay ISO "YYYY-MM-DD" strings, local dates only,
 * so rules.ts and the order summary keep reading them as before.
 */

export const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
]
export const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
export const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"]
export const WEEKDAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]

/** How far back the year picker goes */
export const YEARS_BACK = 110

export type Ymd = { year: number; month: number; day: number }

const pad = (n: number) => String(n).padStart(2, "0")

export function daysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate()
}

/** "1996-04-14" to { year: 1996, month: 3, day: 14 } (month from 0), or null when it isn't a real date */
export function parseIso(value: string): Ymd | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim())
  if (!match) return null
  const year = Number(match[1])
  const month = Number(match[2]) - 1
  const day = Number(match[3])
  if (month < 0 || month > 11 || day < 1 || day > daysInMonth(year, month)) return null
  return { year, month, day }
}

export function toIso({ year, month, day }: Ymd): string {
  return `${String(year).padStart(4, "0")}-${pad(month + 1)}-${pad(day)}`
}

export function todayYmd(now: Date): Ymd {
  return { year: now.getFullYear(), month: now.getMonth(), day: now.getDate() }
}

const serial = ({ year, month, day }: Ymd) => year * 10000 + month * 100 + day

export function isAfter(a: Ymd, b: Ymd): boolean {
  return serial(a) > serial(b)
}

export function sameDay(a: Ymd | null, b: Ymd | null): boolean {
  return Boolean(a && b && serial(a) === serial(b))
}

/** "14 April 1996" */
export function formatLong(value: string): string {
  const ymd = parseIso(value)
  return ymd ? `${ymd.day} ${MONTHS[ymd.month]} ${ymd.year}` : ""
}

/** "Sunday, 14 April 1996": what a screen reader hears on a day */
export function formatSpoken(ymd: Ymd): string {
  const weekday = (new Date(ymd.year, ymd.month, ymd.day).getDay() + 6) % 7
  return `${WEEKDAY_NAMES[weekday]}, ${ymd.day} ${MONTHS[ymd.month]} ${ymd.year}`
}

/** Monday-first index of the 1st of a month: 0 for Monday, 6 for Sunday */
export function leadingBlanks(year: number, month: number): number {
  return (new Date(year, month, 1).getDay() + 6) % 7
}

/** The month as weeks of 7 cells, Monday first; null cells pad the start and the end */
export function monthGrid(year: number, month: number): (number | null)[][] {
  const blanks = leadingBlanks(year, month)
  const count = daysInMonth(year, month)
  const cells = [...Array.from({ length: blanks }, () => null), ...Array.from({ length: count }, (_, i) => i + 1)]
  const padded = [...cells, ...Array.from({ length: (7 - (cells.length % 7)) % 7 }, () => null)]
  return Array.from({ length: padded.length / 7 }, (_, week) => padded.slice(week * 7, week * 7 + 7))
}

/** Adds days, crossing months and years */
export function addDays(ymd: Ymd, days: number): Ymd {
  const date = new Date(ymd.year, ymd.month, ymd.day + days)
  return { year: date.getFullYear(), month: date.getMonth(), day: date.getDate() }
}

/** Adds months, keeping the day where it can (31 March minus a month is 28 or 29 February) */
export function addMonths(ymd: Ymd, months: number): Ymd {
  const index = ymd.year * 12 + ymd.month + months
  const year = Math.floor(index / 12)
  const month = index - year * 12
  return { year, month, day: Math.min(ymd.day, daysInMonth(year, month)) }
}

/** Never later than today: birth dates can't be in the future */
export function clampToToday(ymd: Ymd, today: Ymd): Ymd {
  return isAfter(ymd, today) ? today : ymd
}

/** Years shown in the year picker, newest first */
export function yearRange(today: Ymd): number[] {
  return Array.from({ length: YEARS_BACK + 1 }, (_, i) => today.year - i)
}

/** Where the calendar opens: the chosen date, or a likely birth year when nothing is chosen yet */
export function startingPoint(value: string, today: Ymd): Ymd {
  return parseIso(value) ?? { year: today.year - 30, month: 0, day: 1 }
}

/** Arrow keys over a grid of buttons: the new index, kept inside 0..count-1 */
export function moveIndex(index: number, key: string, cols: number, count: number): number {
  const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -cols, ArrowDown: cols, Home: -index, End: count - 1 - index }[key] ?? 0
  return Math.max(0, Math.min(count - 1, index + step))
}

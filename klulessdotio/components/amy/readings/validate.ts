import type { BirthDetails } from "../cart/details"

/** What someone types into the booking form on a reading page. Pure checks, no browser needed. */

export type BookingInput = {
  name: string
  email: string
  birthDate: string
  birthTime: string
  timeUnknown: boolean
  birthPlace: string
  focus: string
}

export type BookingField = "name" | "email" | "birthDate" | "birthTime" | "birthPlace"

export type BookingErrors = Partial<Record<BookingField, string>>

export type BookingResult =
  { ok: true; errors: BookingErrors; details: BirthDetails } | { ok: false; errors: BookingErrors; details?: undefined }

export const EMPTY_BOOKING: BookingInput = {
  name: "",
  email: "",
  birthDate: "",
  birthTime: "",
  timeUnknown: false,
  birthPlace: "",
  focus: "",
}

/** The order fields sit in on the form, so the first error can take focus */
export const FIELD_ORDER: readonly BookingField[] = ["name", "email", "birthDate", "birthTime", "birthPlace"]

const MESSAGES = {
  name: "Add your name.",
  email: "That email doesn't look right.",
  dateMissing: "Add your birth date.",
  dateFormat: "Pick your birth date from the calendar.",
  dateFuture: "That date hasn't happened yet.",
  timeMissing: "Add your birth time, or tick that you don't know it.",
  timeFormat: "Use hours and minutes, like 06:40.",
  place: "Add the town or city you were born in.",
} as const

const EARLIEST_YEAR = 1900
const pad = (n: number) => String(n).padStart(2, "0")

type Ymd = { year: number; month: number; day: number }

/** The calendar's "1996-04-14", or an older typed "14 / 04 / 1996" (any of / . - or spaces between) */
function readDate(text: string): Ymd | null {
  const iso = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(text)
  if (iso) return { year: Number(iso[1]), month: Number(iso[2]), day: Number(iso[3]) }
  const typed = /^(\d{1,2})\s*[/.\-\s]\s*(\d{1,2})\s*[/.\-\s]\s*(\d{4})$/.exec(text)
  if (typed) return { year: Number(typed[3]), month: Number(typed[2]), day: Number(typed[1]) }
  return null
}

function isRealDate({ year, month, day }: Ymd): boolean {
  const date = new Date(year, month - 1, day)
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
}

const toIso = ({ year, month, day }: Ymd) => `${year}-${pad(month)}-${pad(day)}`

/** A birth date as the picker and checkout keep it ("YYYY-MM-DD"), or "" when it can't be read. Turns older saved "14 / 04 / 1996" into ISO. */
export function toBirthIso(raw: string): string {
  const ymd = readDate(raw.trim())
  return ymd && isRealDate(ymd) && ymd.year >= EARLIEST_YEAR ? toIso(ymd) : ""
}

type DateCheck = { error: string } | { value: string }

function checkDate(raw: string, today: Date): DateCheck {
  const text = raw.trim()
  if (!text) return { error: MESSAGES.dateMissing }
  const ymd = readDate(text)
  if (!ymd || !isRealDate(ymd) || ymd.year < EARLIEST_YEAR) return { error: MESSAGES.dateFormat }
  const endOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1)
  if (new Date(ymd.year, ymd.month - 1, ymd.day) >= endOfToday) return { error: MESSAGES.dateFuture }
  return { value: toIso(ymd) }
}

function isTime(raw: string): boolean {
  const match = /^(\d{1,2})(?:\s*[:.]\s*(\d{2}))?\s*(am|pm)?$/i.exec(raw.trim())
  if (!match) return false
  const [hours, minutes, half] = [Number(match[1]), Number(match[2] ?? "0"), match[3]]
  if (minutes > 59) return false
  if (half) return hours >= 1 && hours <= 12
  // Without am/pm the time needs its minutes, so "640" or "6" isn't guessed at
  return match[2] !== undefined && hours <= 23
}

function checkTime(input: BookingInput): string | undefined {
  if (input.timeUnknown) return undefined
  const text = input.birthTime.trim()
  if (!text) return MESSAGES.timeMissing
  return isTime(text) ? undefined : MESSAGES.timeFormat
}

function checkEmail(raw: string): string | undefined {
  const text = raw.trim()
  if (!text) return undefined
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(text) ? undefined : MESSAGES.email
}

/** Checks the form. Name, birth date, birth place and birth time are needed; the time can be skipped by ticking "I don't know my birth time". */
export function validateBooking(input: BookingInput, today: Date = new Date()): BookingResult {
  const date = checkDate(input.birthDate, today)
  const found: BookingErrors = {
    name: input.name.trim() ? undefined : MESSAGES.name,
    email: checkEmail(input.email),
    birthDate: "error" in date ? date.error : undefined,
    birthTime: checkTime(input),
    birthPlace: input.birthPlace.trim() ? undefined : MESSAGES.place,
  }
  const errors = Object.fromEntries(Object.entries(found).filter(([, message]) => message !== undefined)) as BookingErrors
  if (Object.keys(errors).length > 0 || "error" in date) return { ok: false, errors }
  return {
    ok: true,
    errors,
    details: {
      name: input.name.trim(),
      birthDate: date.value,
      birthTime: input.timeUnknown ? "" : input.birthTime.trim(),
      timeUnknown: input.timeUnknown,
      birthPlace: input.birthPlace.trim(),
    },
  }
}

/** The first field with an error, in the order they appear on the form */
export function firstError(errors: BookingErrors): BookingField | undefined {
  return FIELD_ORDER.find((field) => errors[field] !== undefined)
}

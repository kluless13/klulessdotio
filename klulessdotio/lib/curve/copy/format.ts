import { settle } from "../num"

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

export const finite = (n: number | null | undefined): n is number => typeof n === "number" && Number.isFinite(n)

export function ordinal(n: number): string {
  const tens = n % 100
  if (tens >= 11 && tens <= 13) return `${n}th`
  const suffix = ({ 1: "st", 2: "nd", 3: "rd" } as Record<number, string>)[n % 10] ?? "th"
  return `${n}${suffix}`
}

// "1 Sep", or "8 Dec 2025" when the year differs from the as-of year.
export function fmtDay(day: string, asof: string): string {
  const month = MONTHS[Number(day.slice(5, 7)) - 1]
  const base = `${Number(day.slice(8, 10))} ${month}`
  return day.slice(0, 4) === asof.slice(0, 4) ? base : `${base} ${day.slice(0, 4)}`
}

// "9 Dec": day and month only, whatever the year.
export function fmtDayMonth(day: string): string {
  return `${Number(day.slice(8, 10))} ${MONTHS[Number(day.slice(5, 7)) - 1]}`
}

// "higher than 84% of days" / "lower than 90% of days"; pct is the share of days the value sits above.
export function dayShare(pct: number): string {
  return pct >= 50 ? `higher than ${Math.round(settle(pct))}% of days` : `lower than ${Math.round(settle(100 - pct))}% of days`
}

// Always with the year: used where the date stands alone as a caption.
export function fmtFullDay(day: string): string {
  return `${Number(day.slice(8, 10))} ${MONTHS[Number(day.slice(5, 7)) - 1]} ${day.slice(0, 4)}`
}

export const bp = (n: number): string => `${Math.round(Math.abs(settle(n)))}bp`

export const rate = (n: number): string => `${settle(n).toFixed(2)}%`

export const lowerFirst = (s: string): string => s.charAt(0).toLowerCase() + s.slice(1)

export const plural = (n: number, word: string): string => `${word}${n === 1 ? "" : "s"}`

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
]

/** A calendar month; `month` runs 1 to 12. */
export type Month = { year: number; month: number }

const pad = (n: number) => String(n).padStart(2, "0")

export const monthOf = (day: string): Month => ({ year: Number(day.slice(0, 4)), month: Number(day.slice(5, 7)) })

export const monthKey = (m: Month): string => `${m.year}-${pad(m.month)}`

export const monthTitle = (m: Month): string => `${MONTH_NAMES[m.month - 1]} ${m.year}`

export function shiftMonth(m: Month, n: number): Month {
  const index = m.year * 12 + (m.month - 1) + n
  return { year: Math.floor(index / 12), month: (index % 12) + 1 }
}

/** The month as Monday-first weeks of ISO days, with null for the blanks before the 1st and after the last day. */
export function monthGrid(m: Month): (string | null)[][] {
  const lead = (new Date(Date.UTC(m.year, m.month - 1, 1)).getUTCDay() + 6) % 7
  const length = new Date(Date.UTC(m.year, m.month, 0)).getUTCDate()
  const cells = [
    ...Array.from({ length: lead }, () => null),
    ...Array.from({ length }, (_, i) => `${monthKey(m)}-${pad(i + 1)}`),
  ]
  const weeks = Math.ceil(cells.length / 7)
  return Array.from({ length: weeks }, (_, w) => {
    const week = cells.slice(w * 7, w * 7 + 7)
    return [...week, ...Array.from({ length: 7 - week.length }, () => null)]
  })
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

/** "2026-12-02" → "2 Dec 2026", "2025-05" → "May 2025", "2019" → "2019". */
export function shortDate(iso: string): string {
  const [year, month, day] = iso.split("-")
  if (!month) return year
  const name = MONTHS[Number(month) - 1]
  return day ? `${Number(day)} ${name} ${year}` : `${name} ${year}`
}

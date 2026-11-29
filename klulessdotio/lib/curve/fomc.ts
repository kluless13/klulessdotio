import { withTimeout } from "@/lib/timeout"

const FOMC_URL = "https://www.federalreserve.gov/monetarypolicy/fomccalendars.htm"
const TIMEOUT_MS = 15000
const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"]

const pad = (n: number) => String(n).padStart(2, "0")

// Decision day is the last day of each meeting; the Apr/May label means the meeting ends in May.
export function parseFomcCalendar(html: string): string[] {
  const days = new Set<string>()
  const parts = html.split(/(\d{4}) FOMC Meetings/)
  for (let i = 1; i < parts.length; i += 2) {
    const year = Number(parts[i])
    const body = parts[i + 1]
    const months = [...body.matchAll(/fomc-meeting__month[^>]*>\s*<strong>([^<]+)<\/strong>/g)].map((m) => m[1])
    const dates = [...body.matchAll(/fomc-meeting__date[^>]*>([^<]+)</g)].map((m) => m[1].trim())
    const n = Math.min(months.length, dates.length)
    for (let j = 0; j < n; j++) {
      const text = dates[j].toLowerCase()
      if (text.includes("notation") || text.includes("unscheduled")) continue
      const lastMonth = months[j].split("/").pop()!.trim().slice(0, 3).toLowerCase()
      const month = MONTHS.indexOf(lastMonth) + 1
      const nums = dates[j].match(/\d+/g)
      if (month > 0 && nums) days.add(`${year}-${pad(month)}-${pad(Number(nums[nums.length - 1]))}`)
    }
  }
  return [...days].sort()
}

export async function fetchFomcDays(fetcher: typeof fetch = fetch): Promise<string[]> {
  try {
    const res = await withTimeout(
      fetcher(FOMC_URL, { headers: { "User-Agent": "curve-blocks" }, next: { revalidate: 86400, tags: ["curve"] } }),
      TIMEOUT_MS,
    )
    if (!res.ok) return []
    return parseFomcCalendar(await res.text())
  } catch {
    // No dates means the page hides its meeting lines rather than guessing.
    return []
  }
}

export function nextMeeting(today: string, days: string[]): string | null {
  return days.find((d) => d > today) ?? null
}

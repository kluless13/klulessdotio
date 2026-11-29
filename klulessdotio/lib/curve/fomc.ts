import { withTimeout } from "@/lib/timeout"
import { daysBetween } from "./dates"

const FOMC_URL = "https://www.federalreserve.gov/monetarypolicy/fomccalendars.htm"
const TIMEOUT_MS = 15000
// Scheduled meetings sit at most about 8 weeks apart, so a longer gap means the page no longer lists that year.
const MAX_GAP_DAYS = 63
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

// The signal aborts the request itself; the race also bounds reading the body, whatever the fetcher does with the signal.
async function fetchPage(fetcher: typeof fetch): Promise<string | null> {
  const init = { headers: { "User-Agent": "curve-blocks" }, signal: AbortSignal.timeout(TIMEOUT_MS), next: { revalidate: 86400, tags: ["curve"] } }
  const res = await fetcher(FOMC_URL, init)
  return res.ok ? res.text() : null
}

export async function fetchFomcDays(fetcher: typeof fetch = fetch): Promise<string[]> {
  try {
    const html = await withTimeout(fetchPage(fetcher), TIMEOUT_MS)
    return html === null ? [] : parseFomcCalendar(html)
  } catch {
    // No dates means the page hides its meeting lines rather than guessing.
    return []
  }
}

/** The next decision day after today, or null when the page lists none within a normal meeting gap. */
export function nextMeeting(today: string, days: string[]): string | null {
  const next = days.find((d) => d > today)
  return next !== undefined && daysBetween(today, next) <= MAX_GAP_DAYS ? next : null
}

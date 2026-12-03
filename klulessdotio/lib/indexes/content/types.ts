export type Tier = "yardstick" | "lead" | "data" | "story"

export type Source = { label: string; url: string }

export type PanelSource = { kind: "fred"; id: string } | { kind: "sec"; cik: string } | { kind: "share"; num: string; den: string }

/** One line on an index's chart. `a` is the main colour, `b` the second line. */
export type Panel = { label: string; source: PanelSource; color: "a" | "b"; quarterly?: boolean; note?: string }

/** `date` is YYYY-MM, or YYYY when only the year is known. */
export type TimelineEvent = { date: string; title: string; text: string; source: Source }

export type IndexDef = {
  slug: string
  name: string
  tier: Tier
  hook: string
  /** Right-hand note in the side list. Lead indexes leave it out: theirs is counted live. */
  listNote?: string
  panels: Panel[]
  leadMode?: "peak" | "share-rose"
  timeline?: TimelineEvent[]
  /** A sourced headline for indexes without live data, like the hemline's "3 years". */
  figure?: { value: string; caption: string }
  measures: string
  origin: string
  right: string
  wrong: string
  /** "How early it called it", in other people's words. Lead indexes show our own count beside it. */
  early: string
  chartNote?: string
  sources: Source[]
}

export const fredSeries = (id: string, label: string): Source => ({ label, url: `https://fred.stlouisfed.org/series/${id}` })

export const USREC_SOURCE: Source = fredSeries("USREC", "NBER recession dates, via FRED (USREC)")

export const secFilings = (cik: string, label: string): Source => ({
  label,
  url: `https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=${cik.padStart(10, "0")}&type=10-Q`,
})

export const OUR_METHOD =
  "Lead times are our calculation from the FRED data: the highest 3-month average in the 24 months before each recession, counted only if it fell 3% or more by the time the recession began."

export const SHARE_METHOD =
  "The lipstick result is our calculation from the FRED data: the drugstore share of retail sales in the month before each recession began, compared with its last month. It counts as rising only if the second is higher."

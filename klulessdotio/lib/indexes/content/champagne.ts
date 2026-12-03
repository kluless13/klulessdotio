import type { IndexDef, Source } from "./types"

const DECANTER_2010: Source = { label: "Decanter, Sharp fall in Champagne shipments, 23 Feb 2010", url: "https://www.decanter.com/wine-news/sharp-fall-in-champagne-shipments-59961/" }
const DECANTER_2013: Source = { label: "Decanter, Champagne shipments fall by 14m bottles, 15 Feb 2013", url: "https://www.decanter.com/wine-news/champagne-shipments-fall-by-14m-bottles-21414" }
const COMITE_2024: Source = {
  label: "Comité Champagne, 2023 shipments press release, 13 Jan 2024 (PDF)",
  url: "https://maisons-champagne.com/IMG/pdf/champagne_2023_shipments_press_release_-_jan_2024.pdf",
}
const COMITE_2026: Source = {
  label: "Comité Champagne, 2025 shipments press release, 19 Jan 2026 (PDF)",
  url: "https://www.winebusiness.com/content/file/2025-global-champagne-shipments-press-release-uk.pdf",
}

/** Millions of bottles shipped worldwide, from the Comité Champagne. `null` where the source gives only a change. */
export const CHAMPAGNE: { year: number; bottles: number | null; note?: string; source: Source }[] = [
  { year: 2008, bottles: 322.64, source: DECANTER_2010 },
  { year: 2009, bottles: 293, note: "down 9.1%", source: DECANTER_2010 },
  { year: 2012, bottles: 308.8, note: "down 4.4%", source: DECANTER_2013 },
  { year: 2019, bottles: 297.3, source: COMITE_2024 },
  { year: 2020, bottles: null, note: "down 18% on 2019", source: COMITE_2024 },
  { year: 2022, bottles: 325, note: "over 325 million", source: COMITE_2024 },
  { year: 2023, bottles: 299, note: "down 8.2%", source: COMITE_2024 },
  { year: 2024, bottles: 271.4, source: COMITE_2026 },
  { year: 2025, bottles: 266, source: COMITE_2026 },
]

export const champagne: IndexDef = {
  slug: "champagne",
  name: "Champagne",
  tier: "data",
  hook: "Fewer corks pop when people stop celebrating. Or when shops already have too much stock.",
  listNote: "yearly",
  panels: [],
  measures: "How many bottles of champagne the region ships around the world each year, as a stand-in for celebrations and luxury spending.",
  origin: "Nobody in particular. The name turns up in lists of odd indicators, but we couldn't find who first used it.",
  right:
    "Shipments fell 9.1% in 2009, with sales outside Europe down by a quarter. They fell again in the 2012 euro crisis, and by 18% in the pandemic year of 2020.",
  wrong:
    "Shipments fell in 2023, 2024 and 2025 with no US recession. For 2023 the Comité partly blamed distributors who had overstocked in 2022, and inflation in France. Stocking and destocking make the numbers noisy.",
  early: "No published lead time. Shipments move in the same year as the slowdown, not before.",
  chartNote: "Millions of bottles. Only years with a figure we could check against the Comité or its reporting are shown; 2020 has a percentage change only.",
  sources: [DECANTER_2010, DECANTER_2013, COMITE_2024, COMITE_2026],
}

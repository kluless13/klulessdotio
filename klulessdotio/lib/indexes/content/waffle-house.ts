import type { IndexDef, Source } from "./types"

const AP_2024: Source = {
  label: "AP via Fortune, How the Waffle House index helps FEMA judge hurricane severity, 9 Oct 2024",
  url: "https://fortune.com/2024/10/09/how-waffle-house-index-helps-fema-judge-hurricane-milton-severity/",
}
const AP_2026: Source = { label: "AP via Fortune, Waffle House index and disaster relief, 8 Oct 2026", url: "https://fortune.com/2026/10/08/waffle-house-index-natural-disaster-relief/" }
const NPR_2018: Source = { label: "NPR via WOSU, What is the Waffle House index?, 13 Sep 2018", url: "https://www.wosu.org/2018-09-13/what-is-the-waffle-house-index" }

/** Dated storms. `level` is set only where the source says what the restaurants did: closed is red, a limited menu is yellow. */
export const STORMS: { date: string; storm: string; level: "green" | "yellow" | "red" | null; text: string; source: Source }[] = [
  { date: "2004-08", storm: "Hurricane Charley, Florida", level: "yellow", text: "Fugate's origin story: the only place open was a Waffle House with a limited menu.", source: AP_2024 },
  { date: "2005-08", storm: "Hurricane Katrina", level: "red", text: "Seven locations destroyed and 100 more closed.", source: AP_2024 },
  { date: "2011-05", storm: "Joplin tornado, Missouri", level: null, text: "Both of the town's Waffle Houses reportedly stayed open.", source: AP_2024 },
  { date: "2018-09", storm: "Hurricane Florence", level: null, text: "NPR explains the index to a national audience as the storm closes in.", source: NPR_2018 },
  { date: "2024-09", storm: "Hurricane Helene", level: "red", text: "About two dozen locations in the Carolinas and Georgia were still closed nearly two weeks later.", source: AP_2024 },
  { date: "2024-10", storm: "Hurricane Milton", level: "red", text: "Many stores around Tampa, Cape Coral and St. Petersburg closed before landfall.", source: AP_2024 },
]

export const waffleHouse: IndexDef = {
  slug: "waffle-house",
  name: "Waffle House",
  tier: "data",
  hook: "If the Waffle House is closed, it's really bad. This one measures storms, not recessions.",
  listNote: `${STORMS.length} storms`,
  panels: [],
  measures:
    "Whether the local Waffle House is open after a disaster. Green means the full menu, so power and water are working. Yellow means a limited menu, likely on a generator. Red means closed, and the damage is serious.",
  origin:
    "Craig Fugate, Florida's emergency management chief and later head of FEMA. He says the idea dates from Hurricane Charley in 2004; the name was in print by July 2011.",
  right: "It's a quick, honest read on how hard a place was hit, because the chain is famous for staying open through almost anything.",
  wrong: "It was never meant to forecast anything. FEMA calls it informal and uses many other measures.",
  early: "None. It's a same-day reading of the damage, not a forecast.",
  sources: [AP_2024, AP_2026, NPR_2018],
}

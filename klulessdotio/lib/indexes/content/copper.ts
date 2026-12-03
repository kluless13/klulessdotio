import { fredSeries, USREC_SOURCE, type IndexDef } from "./types"

const CNBC = "https://www.cnbc.com/2016/10/24/copper-prices-not-so-accurate-a-predictor-of-us-recessions-wells-fargo-says.html"

export const copper: IndexDef = {
  slug: "copper",
  name: "Dr. Copper",
  tier: "lead",
  hook: "The metal with a PhD in economics, supposedly. Copper goes into almost everything that gets built.",
  panels: [{ label: "Copper price", source: { kind: "fred", id: "PCOPPUSDM" }, color: "a" }],
  leadMode: "peak",
  measures:
    "The world price of copper. It goes into wiring, buildings, cars and machines, so traders read its price as a gauge of how much the world is building and making.",
  origin:
    "Nobody knows who first called it Dr. Copper; we couldn't find a source. The joke is that copper has a PhD in economics.",
  right: "Wells Fargo's John LaForge found copper fell before the 1981, 2001 and 2007 recessions.",
  wrong:
    "The same study found it missed 1980 and 1990: 3 out of 5, which LaForge said falls short of a medical degree. Copper slid from 2011 to 2016 during an expansion, then hit records in 2025 and 2026, reportedly as traders stocked up ahead of US tariffs rather than because of a boom.",
  early: "No reliable published figure. A 3 to 6 month lead gets quoted online, but we couldn't find where it came from.",
  chartNote: "US dollars per metric ton, not adjusted for inflation. The IMF series starts in 1992.",
  sources: [
    fredSeries("PCOPPUSDM", "IMF global price of copper, via FRED"),
    USREC_SOURCE,
    { label: "CNBC, Copper prices not so accurate a predictor of US recessions, Wells Fargo says, 24 Oct 2016", url: CNBC },
  ],
}

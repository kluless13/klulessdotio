import { fredSeries, USREC_SOURCE, type IndexDef } from "./types"

export const trucks: IndexDef = {
  slug: "heavy-trucks",
  name: "Heavy truck sales",
  tier: "lead",
  hook: "Fleets buy big rigs when they expect more freight. When they stop, they're telling you something.",
  panels: [{ label: "Heavy truck sales", source: { kind: "fred", id: "HTRUCKSSAAR" }, color: "a" }],
  leadMode: "peak",
  measures:
    "Monthly sales of heavy trucks in the US, the big rigs that haul freight. Trucking companies only add to their fleets when they expect business to grow, so orders dry up early when it won't.",
  origin:
    "No single coiner. Bill McBride of Calculated Risk charts it often, noting that sales usually fall sharply before a recession, and RSM's Joseph Brusuelas has written it up too.",
  right: "RSM found that since 1979, every collapse in heavy truck sales has lined up with a recession.",
  wrong:
    "RSM also counts three big drops that came with no recession. Over the two years to September 2025, sales mostly fell while the economy grew about 2.7% a year.",
  early:
    "No solid published figure. One market commentator puts it at about 13 months across seven recessions since 1973, but that comes from a contributor blog, so we lean on our own count.",
  chartNote: "Millions of trucks a year, seasonally adjusted annual rate. The data is revised, so older readings can change.",
  sources: [
    fredSeries("HTRUCKSSAAR", "Bureau of Economic Analysis, heavy weight truck sales, via FRED"),
    USREC_SOURCE,
    {
      label: "Bill McBride, Heavy truck sales collapsed in Q4, Calculated Risk, 6 Jan 2026",
      url: "https://calculatedriskblog.com/2026/01/heavy-truck-sales-collapsed-in-q4-down.html",
    },
    {
      label: "Joseph Brusuelas, Does a decline in heavy truck sales indicate recession?, RSM, 17 Sep 2025",
      url: "https://realeconomy.rsmus.com/market-minute-does-a-decline-in-heavy-truck-sales-indicate-recession/",
    },
  ],
}

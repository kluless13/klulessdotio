import { fredSeries, USREC_SOURCE, type IndexDef } from "./types"

export const boxes: IndexDef = {
  slug: "cardboard-boxes",
  name: "Cardboard boxes",
  tier: "lead",
  hook: "Almost everything you buy spends time in a box. Fewer boxes, fewer things being sold.",
  panels: [{ label: "Paperboard containers", source: { kind: "fred", id: "IPN32221S" }, color: "a" }],
  leadMode: "peak",
  measures:
    "How many corrugated boxes US plants make. Nearly every physical product gets shipped in one, so falling box volumes suggest falling demand for goods.",
  origin:
    "Often attributed to Alan Greenspan, who reportedly watched box demand at the Fed. Every account of that is secondhand; we found nothing from Greenspan himself.",
  right:
    "Trade reporting says box demand fell 10% to 15% in each of the last few recessions. Our count below checks whether boxes peaked ahead of each recession since 1980.",
  wrong:
    "Box shipments fell 8.4% in the last quarter of 2022, the worst drop since 2009, and were down 11% on the year in March 2023. No recession followed. Before 2007 they were flat and gave no warning. Online shopping has also moved some volume to plastic mailers.",
  early: "Nobody has published a lead time for boxes, so the count below is ours alone.",
  chartNote:
    "Production index, 2022 = 100, seasonally adjusted. In January 2025 it jumps 20.8% in one month while industry reports say shipments were falling, so we treat that jump as a break in the data, not real output.",
  sources: [
    fredSeries("IPN32221S", "Federal Reserve industrial production, paperboard containers, via FRED"),
    USREC_SOURCE,
    {
      label: "FreightWaves, Cardboard box demand plunging at rates unseen since the Great Recession, 30 Jan 2023",
      url: "https://www.freightwaves.com/news/cardboard-box-demand-plunging-at-rates-unseen-since-the-great-recession",
    },
    { label: "Fortune, Cardboard sales and the economy, 12 Jun 2023", url: "https://fortune.com/2023/06/12/cardboard-sales-economy-consumer-spending/" },
    {
      label: "Quartz via Yahoo Finance, America's latest recession warning is brown, 3 Apr 2026",
      url: "https://finance.yahoo.com/economy/articles/america-latest-recession-warning-brown-090000933.html",
    },
    { label: "Adam Josephson, Where have the boxes gone?, 10 Jul 2025", url: "https://adamjosephson.substack.com/p/where-have-the-boxes-gone" },
  ],
}

import { fredSeries, USREC_SOURCE, type IndexDef } from "./types"

const YAO = "https://ageconsearch.umn.edu/record/206759/files/831-941-1-PB.pdf"

export const freight: IndexDef = {
  slug: "truck-freight",
  name: "Truck freight",
  tier: "lead",
  hook: "Goods move before they're sold. If the trucks are quiet, the shops will be next.",
  panels: [
    { label: "Truck tonnage", source: { kind: "fred", id: "TRUCKD11" }, color: "a" },
    { label: "Cass shipments", source: { kind: "fred", id: "FRGSHPUSM649NCIS" }, color: "b", note: "Not seasonally adjusted, so it swings with the calendar." },
  ],
  leadMode: "peak",
  measures:
    "How much freight moves by truck in the US, by weight and by number of shipments. Goods travel before they reach the shelves, so freight is an early read on demand for things.",
  origin:
    "Economists have studied it for decades. The popular version is the Cass Freight Index, built from freight bills; in 2019 its reports were written by transport analyst Donald Broughton.",
  right: "Academic work found the transport sector's cycle turns about six months before the wider economy at peaks.",
  wrong:
    "In mid-2019 Cass said its index was signalling a contraction, then conceded it had gone negative before with no recession. By our count, from early 2023 Cass shipments were down on the year for 42 months running, and no recession came.",
  early: "About six months at peaks for the transport sector, per Lahiri, Yao and Young (2004), as summarised by Yao and Sloboda (2005).",
  chartNote: "Truck tonnage is a seasonally adjusted index. Cass shipments are an index of freight bills and start on FRED in 2016.",
  sources: [
    fredSeries("TRUCKD11", "Bureau of Transportation Statistics, truck tonnage index, via FRED"),
    fredSeries("FRGSHPUSM649NCIS", "Cass Freight Index, shipments, via FRED"),
    USREC_SOURCE,
    { label: "Yao and Sloboda, Forecasting cycles in the transportation sector, Journal of the Transportation Research Forum, 2005 (PDF)", url: YAO },
    {
      label: "FreightWaves, Cass data negative, signaling an economic contraction, 20 Jun 2019",
      url: "https://www.freightwaves.com/news/cass-data-negative-signaling-an-economic-contraction",
    },
  ],
}

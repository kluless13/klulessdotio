import { fredSeries, USREC_SOURCE, type IndexDef } from "./types"

export const haircuts: IndexDef = {
  slug: "haircuts",
  name: "Haircuts",
  tier: "lead",
  hook: "Money gets tight, and six weeks between haircuts quietly becomes eight.",
  panels: [{ label: "Personal and laundry services jobs", source: { kind: "fred", id: "CES8081200001" }, color: "a" }],
  leadMode: "peak",
  measures:
    "How often people get their hair cut and other salon services. People stretch the time between visits when money is short, and salons hire less. We chart jobs in personal and laundry services, the closest free monthly series.",
  origin: "No clear coiner. CNBC ran a \"Haircut Index\" piece in March 2012, without a method.",
  right:
    "In that piece, John Paul DeJoria of Paul Mitchell said customers who come every six weeks stretch to eight in a downturn. Salon jobs peaked a few months before the 2007 recession began.",
  wrong:
    "The series is broad: it includes dry cleaners and laundries as well as salons. Its 2020 crash came from lockdowns closing salons, not from people saving money.",
  early: "Nobody has published a lead time, so the count below is ours alone.",
  chartNote: "Thousands of jobs, seasonally adjusted. The 2020 drop was salons closing by order.",
  sources: [
    fredSeries("CES8081200001", "Bureau of Labor Statistics, personal and laundry services jobs, via FRED"),
    USREC_SOURCE,
    { label: "Bureau of Labor Statistics, hair, nail and skin care services jobs (CES8081211001)", url: "https://data.bls.gov/timeseries/CES8081211001" },
    { label: "Patricia Orsini, Haircut index: economy grows as people keep it short, CNBC, 20 Mar 2012", url: "https://www.cnbc.com/id/46796981" },
  ],
}

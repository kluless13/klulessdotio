import { fredSeries, secFilings, USREC_SOURCE, type IndexDef } from "./types"

const POPIK = "https://barrypopik.com/blog/lipstick_index_lipstick_indicator_lipstick_theory"
const NEWSWEEK = "https://www.newsweek.com/id/194906"

export const lipstick: IndexDef = {
  slug: "lipstick",
  name: "Lipstick",
  tier: "lead",
  hook: "When money is tight, people skip the big treats and buy small ones. Lipstick is the classic.",
  panels: [
    {
      label: "Health and personal care stores, share of retail sales",
      source: { kind: "share", num: "RSHPCS", den: "RSXFS" },
      color: "a",
      note: "Mostly pharmacies, so a loose proxy for beauty spending.",
    },
    {
      label: "Estée Lauder quarterly revenue",
      source: { kind: "sec", cik: "1001250" },
      color: "b",
      quarterly: true,
      note: "Most of Estée Lauder's sales are skincare, not lipstick.",
    },
  ],
  leadMode: "share-rose",
  timeline: [
    {
      date: "2001-12",
      title: "The name appears",
      text: "Maureen Dowd uses the phrase \"lipstick index\" in the New York Times. Ten days later the Miami Herald quotes Leonard Lauder: \"When things get tough, women buy lipstick.\"",
      source: { label: "Barry Popik's dated citations", url: POPIK },
    },
    {
      date: "2008",
      title: "Lipstick sales fall",
      text: "Lipstick sales drop 5.8% in the first full year of the Great Recession, while liquid foundation rises 2.5% (Kline and Company data).",
      source: { label: "Newsweek, 2009", url: NEWSWEEK },
    },
    {
      date: "2012",
      title: "A study backs the idea",
      text: "Psychologists find that the share of spending on personal care rose with unemployment from 1992 to 2011, and that recession cues made women want beauty products more.",
      source: { label: "Hill et al., Journal of Personality and Social Psychology, 2012", url: "https://doi.org/10.1037/a0028657" },
    },
  ],
  measures:
    "Spending on small, affordable luxuries like lipstick. The idea is that in a downturn people put off big purchases but keep treating themselves to little ones, so beauty spending holds up or even rises.",
  origin:
    "Leonard Lauder, chairman of Estée Lauder, after lipstick sales rose about 11% in the months after 9/11. The phrase was in the New York Times by December 2001.",
  right:
    "A 2012 study found the share of US spending going to personal care rose with unemployment from 1992 to 2011. Our count below checks whether the drugstore share of retail sales rose during each recession it covers.",
  wrong:
    "Actual lipstick sales fell 5.8% in 2008. Wharton called it \"only a theory\". The store data mixes beauty with pharmacy, so it can't isolate lipstick.",
  early: "Nobody has published a lead time. The idea is that spending shifts during a downturn, not before it.",
  chartNote: "Drugstore share is health and personal care store sales divided by retail sales excluding food services, seasonally adjusted.",
  sources: [
    fredSeries("RSHPCS", "Census Bureau, health and personal care store sales, via FRED"),
    fredSeries("RSXFS", "Census Bureau, retail sales excluding food services, via FRED"),
    secFilings("1001250", "Estée Lauder quarterly filings, SEC EDGAR"),
    USREC_SOURCE,
    { label: "Barry Popik, Lipstick index, dated citations from 2001", url: POPIK },
    { label: "Jessica Bennett, Newsweek, 2009", url: NEWSWEEK },
    { label: "Knowledge at Wharton, First the lipstick index, now Spam?, 28 Apr 2009", url: "https://knowledge.wharton.upenn.edu/article/first-the-lipstick-index-now-spam/" },
    {
      label: "Hill, Rodeheffer, Griskevicius, Durante and White, Boosting beauty in an economic decline, 2012 (PDF)",
      url: "https://carlsonschool-d8.prd.umn.edu/sites/carlsonschool.umn.edu/files/2018-10/Lipstick_JPSP_2012.pdf",
    },
  ],
}

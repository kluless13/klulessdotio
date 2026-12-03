import { secFilings, type IndexDef, type Source } from "./types"

const NPR_2007: Source = {
  label: "NPR, The Bryant Park Project, Krulwich exposes Greenspan's underwear secret, 20 Sep 2007",
  url: "https://www.npr.org/sections/bryantpark/2007/09/robert_krulwich_exposes_greens_1.html",
}
const NPR_2008: Source = { label: "NPR, Alan Greenspan's underwear drawer, 1 Jan 2008 (transcript)", url: "https://www.npr.org/transcripts/17759341" }
const WAPO: Source = { label: "Ylan Q. Mui, Washington Post via NBC News, 31 Aug 2009", url: "https://www.nbcnews.com/id/wbna32623977" }
const NPD: Source = {
  label: "Ellen Warren, Chicago Tribune via the Philadelphia Inquirer, 20 Oct 2009",
  url: "https://www.inquirer.com/philly/phillywomen/New_underwear_designs_put_squeeze_on_mens_midsections.html",
}
const CNBC: Source = { label: "Cindy Perman, Are we in a recovery? Check the underwear, CNBC, 14 Jul 2010", url: "https://www.cnbc.com/2010/07/14/are-we-in-a-recovery-check-the-underwear.html" }
const FORTUNE: Source = { label: "Fortune, 15 Feb 2023", url: "https://fortune.com/2023/02/15/alan-greenspan-mens-underwear-index-us-economy-inflation" }

export const underwear: IndexDef = {
  slug: "mens-underwear",
  name: "Men's underwear",
  tier: "data",
  hook: "Men replace underwear only when they must. When even that gets put off, things are bad.",
  listNote: "Hanes filings",
  panels: [
    {
      label: "Hanesbrands quarterly revenue",
      source: { kind: "sec", cik: "1359841" },
      color: "a",
      quarterly: true,
      note: "Hanesbrands sold its Champion brand in 2024, and its own filings end with Q3 2025 after Gildan bought the company.",
    },
  ],
  timeline: [
    { date: "2007-09", title: "The story airs", text: "NPR's Robert Krulwich says Alan Greenspan once told him men's underwear sales are a flat line that dips when trouble is coming.", source: NPR_2007 },
    { date: "2009-08", title: "A fall forecast", text: "Mintel forecasts a 2.3% fall in men's underwear sales for 2009, the first since it began tracking in 2003.", source: WAPO },
    { date: "2009-10", title: "Or a rise", text: "NPD reports men's underwear sales up 3.2% from January to August, the only clothing category that grew.", source: NPD },
    { date: "2010-07", title: "The rebound", text: "NPD's Marshal Cohen says men's underwear sales rose 8 to 9% in a quarter, after sliding 4 to 6% during the recession.", source: CNBC },
    { date: "2023-02", title: "A misreading", text: "Fortune reads a jump in the price of men's underwear as a sign of confidence. Prices aren't sales, so it can't test the index.", source: FORTUNE },
  ],
  measures:
    "How many pairs of underwear men buy. Sales are normally steady, because men only replace them when they have to, so a dip suggests men are squeezed enough to put off even this. Sales counts are private, so we chart Hanesbrands' quarterly revenue instead.",
  origin:
    "Alan Greenspan, reportedly. The story comes secondhand from NPR's Robert Krulwich, who said in 2007 and 2008 that Greenspan once told him about it. We found no direct quote from Greenspan.",
  right: "NPD said men's underwear sales slid 4 to 6% during the 2007 to 2009 recession, then bounced back 8 to 9% in 2010.",
  wrong: "In 2009 the data argued with itself: Mintel forecast a fall for the year while NPD counted a 3.2% rise through August. Nobody has tested it properly.",
  early: "No published lead time. Krulwich called the dips prescient but never said by how much.",
  chartNote: "Quarterly revenue in US dollars, as filed with the SEC. Hanesbrands sells far more than men's underwear, so this is a loose stand-in.",
  sources: [secFilings("1359841", "Hanesbrands quarterly filings, SEC EDGAR"), NPR_2007, NPR_2008, WAPO, NPD, CNBC, FORTUNE],
}

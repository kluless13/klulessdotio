import { secFilings, type IndexDef, type Source } from "./types"

const NEXTSHARK: Source = { label: "NextShark, on the viral May 2022 post", url: "https://nextshark.com/strippers-forecast-economic-recession" }
const ABC7: Source = {
  label: "Pamela Parker, Are strip clubs a good predictor of a recession?, ABC7 San Francisco, 30 Jun 2022",
  url: "https://abc7.com/post/are-we-in-a-recession-2022-stripper-economic-forecast-market-crash/11990763/",
}
const GUARDIAN: Source = {
  label: "The Guardian, Lipstick sales, packed lunches, strippers' tips: the unlikely signs of recession, 7 Feb 2023 (PressReader reprint)",
  url: "https://www.pressreader.com/usa/the-guardian-usa/20230207/281814288019530",
}
const NBER: Source = { label: "NBER, US business cycle expansions and contractions", url: "https://www.nber.org/research/data/us-business-cycle-expansions-and-contractions" }

export const stripper: IndexDef = {
  slug: "stripper",
  name: "Stripper",
  tier: "data",
  hook: "A night at a strip club is one of the first things people cut. The dancers say they notice first.",
  listNote: "RCI filings",
  panels: [
    {
      label: "RCI Hospitality quarterly revenue",
      source: { kind: "sec", cik: "935419" },
      color: "a",
      quarterly: true,
      note: "One listed strip club company. Its revenue includes the Bombshells restaurant chain.",
    },
  ],
  timeline: [
    {
      date: "2022-05",
      title: "The viral call",
      text: "A New York dancer posts that strip clubs are a leading indicator and that a recession has started. The post spreads widely.",
      source: NEXTSHARK,
    },
    {
      date: "2022-06",
      title: "The news picks it up",
      text: "ABC7 in San Francisco asks whether strip clubs can predict a recession. A dancer booking agency says bookings are at half their pre-pandemic level.",
      source: ABC7,
    },
    {
      date: "2023-02",
      title: "Still on the list",
      text: "The Guardian includes strippers' tips among the unlikely signs of recession.",
      source: GUARDIAN,
    },
    {
      date: "2026",
      title: "No recession",
      text: "The NBER has dated no US recession since the one that ended in April 2020.",
      source: NBER,
    },
  ],
  measures:
    "How much dancers earn in tips and bookings. The theory treats a night at a strip club as a luxury people drop early when they feel squeezed. No public series exists, so we chart the quarterly revenue of RCI Hospitality, a listed strip club company.",
  origin:
    "No single coiner. It took off in May 2022 when a New York dancer's post saying a recession had started went viral, and the news ran with it.",
  right: "Dancers were describing a real drop in their own earnings and bookings in 2022. Local slowdowns are real, even when the national economy keeps growing.",
  wrong: "The 2022 call didn't come true. The NBER has dated no recession since 2020, and even ABC7's own source said to look at the whole economy.",
  early: "Nobody has published a lead time, and the one big call it made hasn't come true.",
  chartNote: "Quarterly revenue in US dollars, as filed with the SEC. It's one company, clubs and restaurants together, so treat it as a rough read, not an index.",
  sources: [secFilings("935419", "RCI Hospitality quarterly filings, SEC EDGAR"), NEXTSHARK, ABC7, GUARDIAN, NBER],
}

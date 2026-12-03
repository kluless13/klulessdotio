import { USREC_SOURCE, type IndexDef, type Source } from "./types"

const BMM: Source = {
  label: "Barr, Mizrach and Mundra, Skyscraper height and the business cycle: separating myth from reality, Applied Economics, 2015, Tables 1 and 2 (working paper PDF)",
  url: "https://kmundra.newark.rutgers.edu/files/2014/10/bmm_skyscraper_appliedeconfinal22sept14.pdf",
}
const THORNTON: Source = { label: "Mark Thornton, Skyscrapers and business cycles, Quarterly Journal of Austrian Economics, 2005", url: "https://mises.org/library/skyscrapers-and-business-cycles" }
const CTBUH: Source = { label: "CTBUH Skyscraper Center, Jeddah Tower", url: "https://www.skyscrapercenter.com/building/jeddah-tower/2" }
const DUBAI: Source = { label: "Al Jazeera, Dubai debt crisis hits markets, 27 Nov 2009", url: "https://www.aljazeera.com/economy/2009/11/27/dubai-debt-crisis-hits-markets" }
const WIKI: Source = { label: "Skyscraper index, Wikipedia", url: "https://en.wikipedia.org/wiki/Skyscraper_Index" }
const DOI: Source = { label: "Barr, Mizrach and Mundra, Applied Economics 47(2), 2015", url: "https://doi.org/10.1080/00036846.2014.967380" }

/** Each world's-tallest building: announced and opened (YYYY-MM), and the nearest US business cycle peak, all from Barr, Mizrach and Mundra. */
export const TOWERS: { name: string; announced: string; opened: string; peak: string | null; pending?: boolean; source: Source }[] = [
  { name: "Pulitzer", announced: "1889-06", opened: "1890-12", peak: "1890-07", source: BMM },
  { name: "Manhattan Life", announced: "1892-02", opened: "1894-05", peak: "1893-01", source: BMM },
  { name: "Park Row", announced: "1896-03", opened: "1899-04", peak: "1895-12", source: BMM },
  { name: "Singer", announced: "1906-02", opened: "1908-05", peak: "1907-05", source: BMM },
  { name: "Met Life", announced: "1907-01", opened: "1910-01", peak: "1907-05", source: BMM },
  { name: "Woolworth", announced: "1910-07", opened: "1913-04", peak: "1910-01", source: BMM },
  { name: "40 Wall", announced: "1929-03", opened: "1930-05", peak: "1929-08", source: BMM },
  { name: "Chrysler", announced: "1928-10", opened: "1930-04", peak: "1929-08", source: BMM },
  { name: "Empire State", announced: "1929-08", opened: "1931-04", peak: "1929-08", source: BMM },
  { name: "World Trade Center", announced: "1964-01", opened: "1970-12", peak: "1960-04", source: BMM },
  { name: "Sears Tower", announced: "1970-07", opened: "1973-09", peak: "1969-12", source: BMM },
  { name: "Petronas Towers", announced: "1991-08", opened: "1999-09", peak: "1990-07", source: BMM },
  { name: "Taipei 101", announced: "1997-10", opened: "2004-12", peak: "2001-03", source: BMM },
  { name: "Burj Khalifa", announced: "2003-02", opened: "2010-01", peak: "2001-03", source: BMM },
  { name: "Jeddah Tower", announced: "2013", opened: "2028", peak: null, pending: true, source: CTBUH },
]

const RECORDS = TOWERS.filter((t) => !t.pending).length

export const skyscrapers: IndexDef = {
  slug: "skyscrapers",
  name: "Skyscrapers",
  tier: "data",
  hook: "Every new world's tallest building, the story goes, gets started right before a crash.",
  listNote: `${RECORDS} towers`,
  panels: [],
  measures:
    "Whether someone has started building a new world's tallest building. The idea is that record towers are a symptom of cheap credit at the top of a boom, and that the bust follows.",
  origin:
    "Andrew Lawrence, a property analyst at Dresdner Kleinwort Benson, in a January 1999 report called \"The Skyscraper Index: Faulty Towers!\".",
  right:
    "The famous pairs fit: the Singer and Met Life towers with the Panic of 1907, the Chrysler and Empire State buildings with 1929, and the Petronas Towers with the 1997 Asian crisis. The Burj Khalifa opened in January 2010, about six weeks after Dubai World asked its creditors for a standstill on its debts.",
  wrong:
    "The Woolworth Building and Taipei 101 came with no crash. Plenty of recessions had no record tower. A 2015 study of all 14 found very little link with the business cycle: the economy predicts building height, not the other way round.",
  early: "No usable lead. The same 2015 study found towers were announced anywhere from zero to 45 months from the nearest peak, before or after.",
  chartNote: "Each bar runs from announcement to opening. Jeddah Tower's bar starts when construction began in 2013 and ends at the CTBUH's estimated completion in 2028.",
  sources: [BMM, DOI, THORNTON, DUBAI, WIKI, CTBUH, USREC_SOURCE],
}

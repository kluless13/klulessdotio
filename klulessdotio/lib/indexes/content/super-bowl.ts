import type { IndexDef, Source } from "./types"

const pfr = (url: string): Source => ({ label: "Pro Football Reference box score", url })

const ZWEIG: Source = { label: "Jason Zweig, The Super Bowl indicator: the secret history, 31 Jan 2011", url: "https://jasonzweig.com/super-bowl-indicator-the-secret-history/" }
const DAMODARAN: Source = {
  label: "Aswath Damodaran, historical S&P 500 returns (histretSP.xls), NYU Stern",
  url: "https://pages.stern.nyu.edu/~adamodar/New_Home_Page/datafile/histretSP.html",
}
const WINNERS: Source = { label: "List of Super Bowl champions, Wikipedia", url: "https://en.wikipedia.org/wiki/List_of_Super_Bowl_champions" }
const SP500: Source = { label: "S&P 500, via FRED (for 2026 so far)", url: "https://fred.stlouisfed.org/series/SP500" }
const INDICATOR: Source = { label: "Super Bowl indicator, Wikipedia", url: "https://en.wikipedia.org/wiki/Super_Bowl_indicator" }

/**
 * Every Super Bowl, with the S&P 500's calendar-year price return in percent. `side` is Koppett's call: a team from the
 * original NFL (every NFC team plus the Steelers, Colts and Browns) means up. The Ravens count as AFL, as Wikipedia marks them.
 */
export const GAMES: { n: number; date: string; winner: string; side: "NFL" | "AFL"; spReturn: number; provisional?: boolean; source: Source }[] = [
  { n: 1, date: "1967-01-15", winner: "Green Bay Packers", side: "NFL", spReturn: 20.09, source: pfr("https://www.pro-football-reference.com/boxscores/196701150gnb.htm") },
  { n: 2, date: "1968-01-14", winner: "Green Bay Packers", side: "NFL", spReturn: 7.66, source: pfr("https://www.pro-football-reference.com/boxscores/196801140gnb.htm") },
  { n: 3, date: "1969-01-12", winner: "New York Jets", side: "AFL", spReturn: -11.36, source: pfr("https://www.pro-football-reference.com/boxscores/196901120clt.htm") },
  { n: 4, date: "1970-01-11", winner: "Kansas City Chiefs", side: "AFL", spReturn: 0.1, source: pfr("https://www.pro-football-reference.com/boxscores/197001110kan.htm") },
  { n: 5, date: "1971-01-17", winner: "Baltimore Colts", side: "NFL", spReturn: 10.79, source: pfr("https://www.pro-football-reference.com/boxscores/197101170clt.htm") },
  { n: 6, date: "1972-01-16", winner: "Dallas Cowboys", side: "NFL", spReturn: 15.63, source: pfr("https://www.pro-football-reference.com/boxscores/197201160dal.htm") },
  { n: 7, date: "1973-01-14", winner: "Miami Dolphins", side: "AFL", spReturn: -17.37, source: pfr("https://www.pro-football-reference.com/boxscores/197301140mia.htm") },
  { n: 8, date: "1974-01-13", winner: "Miami Dolphins", side: "AFL", spReturn: -29.72, source: pfr("https://www.pro-football-reference.com/boxscores/197401130mia.htm") },
  { n: 9, date: "1975-01-12", winner: "Pittsburgh Steelers", side: "NFL", spReturn: 31.55, source: pfr("https://www.pro-football-reference.com/boxscores/197501120min.htm") },
  { n: 10, date: "1976-01-18", winner: "Pittsburgh Steelers", side: "NFL", spReturn: 19.15, source: pfr("https://www.pro-football-reference.com/boxscores/197601180dal.htm") },
  { n: 11, date: "1977-01-09", winner: "Oakland Raiders", side: "AFL", spReturn: -11.5, source: pfr("https://www.pro-football-reference.com/boxscores/197701090min.htm") },
  { n: 12, date: "1978-01-15", winner: "Dallas Cowboys", side: "NFL", spReturn: 1.06, source: pfr("https://www.pro-football-reference.com/boxscores/197801150dal.htm") },
  { n: 13, date: "1979-01-21", winner: "Pittsburgh Steelers", side: "NFL", spReturn: 12.31, source: pfr("https://www.pro-football-reference.com/boxscores/197901210dal.htm") },
  { n: 14, date: "1980-01-20", winner: "Pittsburgh Steelers", side: "NFL", spReturn: 25.77, source: pfr("https://www.pro-football-reference.com/boxscores/198001200pit.htm") },
  { n: 15, date: "1981-01-25", winner: "Oakland Raiders", side: "AFL", spReturn: -9.73, source: pfr("https://www.pro-football-reference.com/boxscores/198101250phi.htm") },
  { n: 16, date: "1982-01-24", winner: "San Francisco 49ers", side: "NFL", spReturn: 14.76, source: pfr("https://www.pro-football-reference.com/boxscores/198201240cin.htm") },
  { n: 17, date: "1983-01-30", winner: "Washington Redskins", side: "NFL", spReturn: 17.27, source: pfr("https://www.pro-football-reference.com/boxscores/198301300mia.htm") },
  { n: 18, date: "1984-01-22", winner: "Los Angeles Raiders", side: "AFL", spReturn: 1.4, source: pfr("https://www.pro-football-reference.com/boxscores/198401220rai.htm") },
  { n: 19, date: "1985-01-20", winner: "San Francisco 49ers", side: "NFL", spReturn: 26.33, source: pfr("https://www.pro-football-reference.com/boxscores/198501200mia.htm") },
  { n: 20, date: "1986-01-26", winner: "Chicago Bears", side: "NFL", spReturn: 14.62, source: pfr("https://www.pro-football-reference.com/boxscores/198601260chi.htm") },
  { n: 21, date: "1987-01-25", winner: "New York Giants", side: "NFL", spReturn: 2.03, source: pfr("https://www.pro-football-reference.com/boxscores/198701250den.htm") },
  { n: 22, date: "1988-01-31", winner: "Washington Redskins", side: "NFL", spReturn: 12.4, source: pfr("https://www.pro-football-reference.com/boxscores/198801310den.htm") },
  { n: 23, date: "1989-01-22", winner: "San Francisco 49ers", side: "NFL", spReturn: 27.25, source: pfr("https://www.pro-football-reference.com/boxscores/198901220cin.htm") },
  { n: 24, date: "1990-01-28", winner: "San Francisco 49ers", side: "NFL", spReturn: -6.56, source: pfr("https://www.pro-football-reference.com/boxscores/199001280den.htm") },
  { n: 25, date: "1991-01-27", winner: "New York Giants", side: "NFL", spReturn: 26.31, source: pfr("https://www.pro-football-reference.com/boxscores/199101270buf.htm") },
  { n: 26, date: "1992-01-26", winner: "Washington Redskins", side: "NFL", spReturn: 4.46, source: pfr("https://www.pro-football-reference.com/boxscores/199201260buf.htm") },
  { n: 27, date: "1993-01-31", winner: "Dallas Cowboys", side: "NFL", spReturn: 7.06, source: pfr("https://www.pro-football-reference.com/boxscores/199301310buf.htm") },
  { n: 28, date: "1994-01-30", winner: "Dallas Cowboys", side: "NFL", spReturn: -1.54, source: pfr("https://www.pro-football-reference.com/boxscores/199401300buf.htm") },
  { n: 29, date: "1995-01-29", winner: "San Francisco 49ers", side: "NFL", spReturn: 34.11, source: pfr("https://www.pro-football-reference.com/boxscores/199501290sdg.htm") },
  { n: 30, date: "1996-01-28", winner: "Dallas Cowboys", side: "NFL", spReturn: 20.26, source: pfr("https://www.pro-football-reference.com/boxscores/199601280dal.htm") },
  { n: 31, date: "1997-01-26", winner: "Green Bay Packers", side: "NFL", spReturn: 31.01, source: pfr("https://www.pro-football-reference.com/boxscores/199701260gnb.htm") },
  { n: 32, date: "1998-01-25", winner: "Denver Broncos", side: "AFL", spReturn: 26.67, source: pfr("https://www.pro-football-reference.com/boxscores/199801250den.htm") },
  { n: 33, date: "1999-01-31", winner: "Denver Broncos", side: "AFL", spReturn: 19.53, source: pfr("https://www.pro-football-reference.com/boxscores/199901310atl.htm") },
  { n: 34, date: "2000-01-30", winner: "St. Louis Rams", side: "NFL", spReturn: -10.14, source: pfr("https://www.pro-football-reference.com/boxscores/200001300oti.htm") },
  { n: 35, date: "2001-01-28", winner: "Baltimore Ravens", side: "AFL", spReturn: -13.04, source: pfr("https://www.pro-football-reference.com/boxscores/200101280nyg.htm") },
  { n: 36, date: "2002-02-03", winner: "New England Patriots", side: "AFL", spReturn: -23.37, source: pfr("https://www.pro-football-reference.com/boxscores/200202030nwe.htm") },
  { n: 37, date: "2003-01-26", winner: "Tampa Bay Buccaneers", side: "NFL", spReturn: 26.38, source: pfr("https://www.pro-football-reference.com/boxscores/200301260rai.htm") },
  { n: 38, date: "2004-02-01", winner: "New England Patriots", side: "AFL", spReturn: 8.99, source: pfr("https://www.pro-football-reference.com/boxscores/200402010car.htm") },
  { n: 39, date: "2005-02-06", winner: "New England Patriots", side: "AFL", spReturn: 3.0, source: pfr("https://www.pro-football-reference.com/boxscores/200502060nwe.htm") },
  { n: 40, date: "2006-02-05", winner: "Pittsburgh Steelers", side: "NFL", spReturn: 13.62, source: pfr("https://www.pro-football-reference.com/boxscores/200602050pit.htm") },
  { n: 41, date: "2007-02-04", winner: "Indianapolis Colts", side: "NFL", spReturn: 3.53, source: pfr("https://www.pro-football-reference.com/boxscores/200702040chi.htm") },
  { n: 42, date: "2008-02-03", winner: "New York Giants", side: "NFL", spReturn: -38.49, source: pfr("https://www.pro-football-reference.com/boxscores/200802030nwe.htm") },
  { n: 43, date: "2009-02-01", winner: "Pittsburgh Steelers", side: "NFL", spReturn: 23.45, source: pfr("https://www.pro-football-reference.com/boxscores/200902010crd.htm") },
  { n: 44, date: "2010-02-07", winner: "New Orleans Saints", side: "NFL", spReturn: 12.78, source: pfr("https://www.pro-football-reference.com/boxscores/201002070clt.htm") },
  { n: 45, date: "2011-02-06", winner: "Green Bay Packers", side: "NFL", spReturn: -0.003, source: pfr("https://www.pro-football-reference.com/boxscores/201102060pit.htm") },
  { n: 46, date: "2012-02-05", winner: "New York Giants", side: "NFL", spReturn: 13.41, source: pfr("https://www.pro-football-reference.com/boxscores/201202050nwe.htm") },
  { n: 47, date: "2013-02-03", winner: "Baltimore Ravens", side: "AFL", spReturn: 29.6, source: pfr("https://www.pro-football-reference.com/boxscores/201302030sfo.htm") },
  { n: 48, date: "2014-02-02", winner: "Seattle Seahawks", side: "NFL", spReturn: 11.39, source: pfr("https://www.pro-football-reference.com/boxscores/201402020den.htm") },
  { n: 49, date: "2015-02-01", winner: "New England Patriots", side: "AFL", spReturn: -0.73, source: pfr("https://www.pro-football-reference.com/boxscores/201502010sea.htm") },
  { n: 50, date: "2016-02-07", winner: "Denver Broncos", side: "AFL", spReturn: 9.54, source: pfr("https://www.pro-football-reference.com/boxscores/201602070den.htm") },
  { n: 51, date: "2017-02-05", winner: "New England Patriots", side: "AFL", spReturn: 19.42, source: pfr("https://www.pro-football-reference.com/boxscores/201702050atl.htm") },
  { n: 52, date: "2018-02-04", winner: "Philadelphia Eagles", side: "NFL", spReturn: -6.24, source: pfr("https://www.pro-football-reference.com/boxscores/201802040nwe.htm") },
  { n: 53, date: "2019-02-03", winner: "New England Patriots", side: "AFL", spReturn: 28.88, source: pfr("https://www.pro-football-reference.com/boxscores/201902030ram.htm") },
  { n: 54, date: "2020-02-02", winner: "Kansas City Chiefs", side: "AFL", spReturn: 16.26, source: pfr("https://www.pro-football-reference.com/boxscores/202002020kan.htm") },
  { n: 55, date: "2021-02-07", winner: "Tampa Bay Buccaneers", side: "NFL", spReturn: 26.89, source: pfr("https://www.pro-football-reference.com/boxscores/202102070tam.htm") },
  { n: 56, date: "2022-02-13", winner: "Los Angeles Rams", side: "NFL", spReturn: -19.44, source: pfr("https://www.pro-football-reference.com/boxscores/202202130cin.htm") },
  { n: 57, date: "2023-02-12", winner: "Kansas City Chiefs", side: "AFL", spReturn: 24.23, source: pfr("https://www.pro-football-reference.com/boxscores/202302120phi.htm") },
  { n: 58, date: "2024-02-11", winner: "Kansas City Chiefs", side: "AFL", spReturn: 23.31, source: pfr("https://www.pro-football-reference.com/boxscores/202402110kan.htm") },
  { n: 59, date: "2025-02-09", winner: "Philadelphia Eagles", side: "NFL", spReturn: 16.39, source: pfr("https://www.pro-football-reference.com/boxscores/202502090phi.htm") },
  { n: 60, date: "2026-02-08", winner: "Seattle Seahawks", side: "NFL", spReturn: 8.12, provisional: true, source: pfr("https://www.pro-football-reference.com/boxscores/202602080nwe.htm") },
]

/** Koppett's rule: an original-NFL winner calls a rising market. A hit is when the call matched the year. */
export function superBowlTally(games: readonly { side: "NFL" | "AFL"; spReturn: number }[]): { hits: number; total: number; up: number } {
  return {
    hits: games.filter((g) => g.spReturn > 0 === (g.side === "NFL")).length,
    total: games.length,
    up: games.filter((g) => g.spReturn > 0).length,
  }
}

const tally = superBowlTally(GAMES.filter((g) => !g.provisional))

export const superBowl: IndexDef = {
  slug: "super-bowl",
  name: "Super Bowl",
  tier: "story",
  hook: "If a team from the old NFL wins, stocks rise this year. It was written as a joke.",
  listNote: `${tally.hits} of ${tally.total}`,
  panels: [],
  measures:
    "Which league the Super Bowl winner came from. A team from the original NFL, which means every NFC team plus the Steelers, Colts and Browns, calls a rising stock market for the year. A team from the old AFL calls a falling one.",
  origin:
    "Sportswriter Leonard Koppett, in The Sporting News on 11 February 1978. He meant it as a joke about mistaking coincidence for cause, and later called it an embarrassment to rational thought.",
  right: "It went 10 for 11 on the years Koppett had when he wrote it, 1967 to 1977.",
  wrong:
    "Since he published, it has done much worse, and since 2000 it's been below a coin flip. Simply guessing that the market goes up every year has beaten it.",
  early: "It calls the rest of the calendar year, about 11 months, by design. It has nothing to say about recessions.",
  chartNote:
    "S&P 500 calendar-year price return, without dividends, from Damodaran's year-end levels. 2011 counts as a miss: the index closed 0.003% lower. 2026 is provisional, using FRED's S&P 500 so far this year.",
  sources: [ZWEIG, WINNERS, DAMODARAN, SP500, INDICATOR],
}

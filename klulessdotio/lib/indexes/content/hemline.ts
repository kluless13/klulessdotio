import type { IndexDef, Source } from "./types"

const PAPER: Source = {
  label: "M. van Baardwijk and P.H. Franses, The hemline and the economy: is there any match?, Erasmus School of Economics, 2010",
  url: "https://web.archive.org/web/20120306100914/http://publishing.eur.nl/ir/repub/asset/20147/EI%202010-40.pdf",
}
const RECORD: Source = { label: "Econometric Institute report EI 2010-40, RePEc record", url: "https://ideas.repec.org/p/ems/eureir/20147.html" }
const ERASMUS: Source = { label: "Erasmus University, Hemline index: true or false?, 7 Mar 2023", url: "https://www.eur.nl/en/news/hemline-index-true-or-false" }
const WIKI: Source = {
  label: "Hemline index, Wikipedia, on the Taylor and Nystrom attributions (citing Henrietta Prast, Fashionomics, Wilmott Magazine, June 2005)",
  url: "https://en.wikipedia.org/wiki/Hemline_index",
}
const FORESIGHT: Source = { label: "Foresight, Hemlines and the economy: which goes down first?, issue 26, 2012", url: "https://ideas.repec.org/a/for/ijafaa/y2012i26p27-28.html" }

export const hemline: IndexDef = {
  slug: "hemline",
  name: "Hemline",
  tier: "story",
  hook: "Short skirts in a boom, long skirts in a bust. Or so the story goes.",
  listNote: "1920s",
  panels: [],
  figure: { value: "3 years", caption: "how far hemlines trail the economy. They follow it; they don't predict it." },
  timeline: [
    {
      date: "1928",
      title: "Economics of Fashion",
      text: "Paul Nystrom's Economics of Fashion ties fashion cycles to moods and money. Some trace the idea to here.",
      source: { label: "Henrietta Prast, Wilmott Magazine, 2005, via Wikipedia", url: WIKI.url },
    },
    {
      date: "1929",
      title: "Taylor's thesis",
      text: "George Taylor's Wharton thesis on the stocking trade notes that shorter skirts sold more stockings. He's usually credited with the index, though the thesis never mentions recessions.",
      source: { label: "Wikipedia, Hemline index", url: WIKI.url },
    },
    {
      date: "2010",
      title: "The only real test",
      text: "Two Erasmus economists score skirt lengths in L'Officiel every month from 1921 to 2009. The economy leads hemlines by about three years. Hemlines predict nothing.",
      source: { label: "van Baardwijk and Franses, Econometric Institute report EI 2010-40", url: PAPER.url },
    },
    {
      date: "2023",
      title: "\"An urban legend: a good story with no real-world value.\"",
      text: "Philip Hans Franses, one of the two economists behind the 2010 test.",
      source: { label: "Philip Hans Franses, Erasmus University, 7 Mar 2023", url: ERASMUS.url },
    },
  ],
  measures: "How long skirts are in a given year. The legend says hemlines rise in good times, when people feel bold, and drop in bad times.",
  origin:
    "Usually credited to Wharton economist George Taylor in the 1920s, but his thesis was about stockings, not recessions. Others trace it to Paul Nystrom's 1928 book. It's been retold in every downturn since.",
  right: "Hemlines and the economy really are linked. The 2010 study found a modest connection over nearly 90 years of fashion magazines.",
  wrong:
    "The arrow points the wrong way. Skirts follow the economy by about three years, so by the time hemlines move, the recession is long over. Its own tester now calls it a legend.",
  early: "It doesn't lead at all. The 2010 study found hemlines trail the economy by about three years.",
  chartNote: "We couldn't read Taylor's 1929 thesis ourselves, so the Taylor line relies on the sources above.",
  sources: [PAPER, RECORD, ERASMUS, WIKI, FORESIGHT],
}

import { fredSeries, USREC_SOURCE, type IndexDef } from "./types"

export const rv: IndexDef = {
  slug: "rv-shipments",
  name: "RV shipments",
  tier: "lead",
  hook: "When people stop buying campers, a slowdown is often close. Factories feel it first.",
  panels: [
    { label: "Travel trailers", source: { kind: "fred", id: "IPG336214S" }, color: "a" },
    { label: "Motor homes", source: { kind: "fred", id: "IPN336213S" }, color: "b" },
  ],
  leadMode: "peak",
  measures:
    "How many travel trailers, campers and motor homes factories build. An RV is a big, optional purchase most people finance, so it's one of the first things households put off when they get nervous.",
  origin:
    "No one person coined it. PBS NewsHour explained the idea in December 2007, and economist Menzie Chinn tested it in 2018. Richard Curtin forecast RV shipments for the industry for decades, which is why his name often comes up.",
  right:
    "Chinn found that years when shipments fell were generally followed by a recession the next year. By our count below, travel trailers peaked well ahead of most recessions since 1980.",
  wrong:
    "Chinn's test also flagged 1986 and 1996, and nothing came. The 2019 slump called 2020, but a pandemic caused that one. Our count below flags any big fall since then that no recession has followed.",
  early: "About a year, going by Chinn: a fall in shipments one year tends to come before a recession the next.",
  chartNote: "Production indexes, 2017 = 100. Travel trailers are seasonally adjusted; motor homes aren't.",
  sources: [
    fredSeries("IPG336214S", "Federal Reserve industrial production, via FRED: travel trailers and campers"),
    fredSeries("IPN336213S", "Federal Reserve industrial production, via FRED: motor homes"),
    USREC_SOURCE,
    {
      label: "Menzie Chinn, Recreational vehicle sales as recession indicator, Econbrowser, 17 Dec 2018",
      url: "https://econbrowser.com/archives/2018/12/recreational-vehicle-sales-as-recession-indicator",
    },
    { label: "Paul Solman, PBS NewsHour, 10 Dec 2007", url: "https://www.pbs.org/newshour/economy/i-read-that-the-drop-of-sales" },
  ],
}

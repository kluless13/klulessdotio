import { fredSeries, USREC_SOURCE, type IndexDef } from "./types"

export const sahm: IndexDef = {
  slug: "sahm",
  name: "Sahm rule",
  tier: "yardstick",
  hook: "The real one, for comparison",
  panels: [{ label: "Real-time Sahm rule", source: { kind: "fred", id: "SAHMREALTIME" }, color: "a" }],
  measures:
    "The Sahm rule fires when the 3-month average jobless rate rises half a point above its low of the past year. It has caught every recession since 1960, a few months in. Every folk index below is measured against the same recessions.",
  origin:
    "Claudia Sahm, then an economist at the Federal Reserve Board, proposed it in May 2019 for the Hamilton Project at Brookings, as a trigger for automatic stimulus payments.",
  right: "It flagged all nine US recessions since 1960, using only the unemployment rate.",
  wrong: "It fired in 1976 with no recession, and again in July 2024. No recession has been declared since.",
  early:
    "It isn't meant to be early. In 8 of the 9 recessions since 1960 it fired 2 to 4 months after the recession began; only in 1969 did it fire first.",
  chartNote: "Real-time Sahm rule, percentage points. The dashed line is the 0.50 trigger.",
  sources: [
    fredSeries("SAHMREALTIME", "Real-time Sahm rule recession indicator, via FRED (SAHMREALTIME)"),
    USREC_SOURCE,
    {
      label: "Claudia Sahm, Direct stimulus payments to individuals, The Hamilton Project, May 2019",
      url: "https://www.hamiltonproject.org/papers/direct_stimulus_payments_to_individuals",
    },
  ],
}

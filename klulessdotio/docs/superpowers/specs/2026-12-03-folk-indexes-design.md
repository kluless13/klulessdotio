# Folk indexes: design

Date: 2026-12-03. Branch: `feat/indexes`. Route: `/indexes`.

## Intent

Angad wants a page on 1tx.dev that collects unusual economic indicators ("folk indexes"): the lipstick, hemline, cardboard box, RV and stripper indexes and others like them. It is both a curiosity people share and a tool he would actually check. Every number is real and credited; the page is honest about which legends hold up and which don't.

It is a separate page from Curve blocks. The two are never mixed. Both are reached from a new "Tools" section on the home page.

## Goals

- One page per index, switched with a side list that slides between them.
- For each index: what it measures, who coined it and where, what it got right and wrong, and how early it called turns.
- Live data wherever it exists (FRED and SEC filings), refreshed on weekdays like Curve blocks.
- A timeframe picker on every chart with real time-series data.
- Order by how real the evidence is: real data with our own lead-time calculations first, then real data without a calculation, then stories and superstitions in their own area.
- Night mode, phone layout and share cards.
- A "Tools" section on the home page linking to Curve blocks and Folk indexes.

## Non-goals

- The Big Mac index or any purchasing-power price comparison.
- The hot waitress index (dropped as sexist).
- Overlaying or comparing two indexes on one chart.
- Alerts, email signups or trade signals.
- Changing anything on the Curve blocks page.

## Anti-goals (failure even if it works)

- Any invented or estimated number shown as data.
- A claim without a credited source, or a shaky claim shown as fact.
- Generic, LLM-sounding copy. Em or en dashes. Title case or all caps.
- Breaking or slowing Curve blocks.

## Approaches considered

- **A. Live pages, cached (picked).** Each index page reads FRED and SEC data through Next's data cache (one day, tag `indexes`). A weekday cron drops the tag once the sources answer. Same pattern as Curve blocks, already proven in production.
- **B. Daily snapshot.** A cron fetches everything, computes, and stores one JSON file that pages read. Faster first load and no source calls on visits, but adds a storage step and a new failure point the site doesn't use anywhere.

Angad picked A: fewer moving parts and a pattern the site already runs.

## The list (14, plus a yardstick)

Order on the page and in the side list:

**The yardstick (pinned above the list)**
- **Sahm rule.** FRED `SAHMREALTIME`. Shown as "the real one" so visitors can compare. Caught every recession since 1960, usually 2 to 4 months after it started; false alarms in 1976 and July 2024.

**Real data, with our lead times**
1. **RV shipments.** FRED `IPG336214S` (travel trailers and campers, industrial production) with `IPN336213S` (motor homes) as a second line. Richard Curtin wrote RVIA forecasts but did not coin the index. The 2022 to 2026 fall with no recession is the false-alarm story.
2. **Cardboard boxes.** FRED `IPN32221S`. Greenspan link labelled "often attributed" (no primary source). Mark the January 2025 jump (+20.8% in a month while real shipments fell) as a likely data break.
3. **Heavy truck sales.** FRED `HTRUCKSSAAR`.
4. **Truck freight.** FRED `TRUCKD11` for history, Cass shipments `FRGSHPUSM649NCIS` as a second line for the 2023 to 2026 "freight recession that wasn't".
5. **Dr. Copper.** FRED `PCOPPUSDM`, from 1992. The nickname's origin is unknown; say so. The 2025 to 2026 tariff-driven record is the cautionary tale.
6. **Lipstick.** Health and personal care store sales as a share of retail sales (FRED `RSHPCS` / `RSXFS`; Hill et al. 2012 tested share of spending; see "Our lead times"), plus Estée Lauder quarterly revenue from SEC filings as a second panel (Leonard Lauder coined the index; most of their sales are skincare, noted). 2008 lipstick sales fell 5.8% (Kline).
7. **Haircuts.** FRED `CES8081200001` (personal and laundry services jobs).

**Real data**
8. **Champagne.** Comité Champagne annual shipments, sourced points typed into content with a source per point (2008, 2009, 2012, 2019 to 2025). No clear coiner; say so. Not live.
9. **Skyscrapers.** The 14 record towers 1889 to 2010 with announcement and opening dates from Barr, Mizrach and Mundra (Applied Economics, 2015), plus Jeddah Tower as pending. Andrew Lawrence, Dresdner Kleinwort Benson, 1999. The same paper found no link to the cycle. Not live.
10. **Men's underwear.** Hanesbrands quarterly revenue from SEC filings, 2009 to Q3 2025 (Gildan bought it in 2025; the 2024 Champion sale is marked). The Greenspan story is secondhand, via Robert Krulwich on NPR (2007, 2008); say so.
11. **Stripper.** RCI Hospitality quarterly revenue from SEC filings, 2010 to now, labelled as one listed strip club company and including its Bombshells restaurants. Story: the viral May 2022 post, ABC7 June 2022, the Guardian February 2023, and no recession.
12. **Waffle House.** Green, yellow and red levels and six dated storms 2004 to 2024. Craig Fugate, FEMA. Not live.

**Stories and superstitions (their own area)**
13. **Hemline.** Usually credited to George Taylor (1920s); attribution contested. van Baardwijk and Franses (2010) found hemlines trail the economy by about three years. Timeline.
14. **Super Bowl.** Leonard Koppett, The Sporting News, 11 February 1978, who called it a joke. All 60 games against the S&P 500 calendar-year price return: right 39 of 59 (66%) by his rule, but the market rose 44 of 59 (75%), so always guessing "up" beats it. Since 2000 it's below a coin flip.

Left out: diaper rash cream, nail polish, MAMA noodles, presidential cycle, January barometer, magazine cover, scrap steel, trash, cranes, Baltic Dry.

## Data

**Sources**
- FRED CSV, reusing `parseFredCsv` and the retry and timeout approach in `lib/curve/fred.ts`. Cached one day under tag `indexes`.
- SEC EDGAR company facts (`data.sec.gov/api/xbrl/companyfacts/CIK<10 digits>.json`), free, no key. Quarterly revenue is stitched across XBRL tags (`SalesRevenueNet`, `Revenues`, `RevenueFromContractWithCustomerExcludingAssessedTax`), using facts with a quarterly `frame` (e.g. `CY2019Q3`), de-duplicated by frame. Q4 is derived from the annual figure minus Q1 to Q3 when no quarterly frame exists. Checked 2026-12-03: RCI (CIK 935419) 2010Q1 to 2026Q2, Hanesbrands (1359841) 2009Q2 to 2025Q3, Estée Lauder (1001250) 2009Q3 to 2026Q3. The SEC asks automated clients to send a User-Agent naming the app and a contact.
- FRED `USREC` for recession shading on every chart and for the recession dates used in lead times. Credit NBER.
- Sourced static points (champagne, skyscrapers, Waffle House storms, Super Bowl games and S&P returns, hemline and stripper timelines) live in typed content files, each point with its own source URL.

**Failure behaviour.** As in Curve blocks: each source gets bounded tries. A failed series hides its own chart with a plain line ("The data source didn't answer. Try again later.") rather than taking the page down. The weekday cron only drops the cache once FRED answers, so a FRED outage keeps yesterday's data.

**Fixtures.** `INDEXES_FIXTURE_DIR` (dev and test only, never production) swaps the network for saved FRED and SEC files, like `CURVE_FIXTURE_DIR`.

## Our lead times

For tier 1 indexes, computed live from the series and `USREC`, and labelled "our calculation" with the method one tap away. The rule is strict on purpose, so the page never flatters an index (Claude's call, from the anti-goals):
- Smooth with a centred 3-month average (quarterly data: none).
- **Peaks.** Before each recession start since 1980 (from `USREC`), find the series' highest point in the 24 months before. The window never reaches back past the previous recession's end, so 1981 can't pick up the 1980 peak.
- **Troughs.** Around each recession end, find the lowest point from 24 months before to 12 months after; report the lead or lag.
- **What counts.** A turn counts only if it is inside the window, not on its first or last month, and the series fell at least 3% from that peak by the recession start (or rose at least 3% from that trough within 12 months). Otherwise the result is "no clear peak" (or "no clear trough").
- Summaries count honestly: "peaked 5 to 20 months before 4 of 6 recessions since 1980; no clear peak before 2007 and 2020."
- **Lipstick is the exception (Claude's call).** The legend says lipstick spending rises in downturns, so a peak-before test checks the opposite claim. Lipstick uses health and personal care store sales as a share of total retail sales (`RSHPCS` divided by FRED `RSXFS`), the closest public match to the share Hill et al. 2012 tested. Its calculation is "the share rose during X of N recessions since 1992", measured from recession start to end. It stays in tier 1.

Published lead times from others (e.g. hemlines lag by about three years) are shown as theirs, with credit.

## Page structure

- `/indexes` opens on a short intro and the Sahm rule yardstick, with the side list.
- `/indexes/[slug]` for each index, statically generated and revalidated through the data cache. Switching uses client navigation, so the URL changes and Back works, and the content slides.
- Desktop: side list on the left, grouped by tier with tier headings. Phone: the list becomes a swipeable row at the top.
- Each index page: title and one-line hook; the chart (or timeline) with the timeframe picker; the latest reading where live; "What it measures", "Where it came from", "What it got right", "What it got wrong", "How early it called it"; then "Sources" with every link.
- Story indexes show a dated timeline in the chart's place, labelled "No data series exists, so here's the record."
- Super Bowl shows a year-by-year hit and miss strip with the S&P return.
- Recessions shaded grey on every time chart.
- Chart notes for data breaks and caveats (box break, Champion sale, Hanes series end, Bombshells).

**Timeframe picker.** Copies Curve blocks: preset chips 5Y, 10Y, 20Y and All, plus Custom (the `.curve-range` popover pattern) with "Jump to" pills for recessions (1990, 2001, 2008, Covid). The range is kept in the URL so a shared link opens the same view. Short series show only the chips that fit.

**Share cards.** `/api/indexes/card?id=<slug>`, following `/api/curve/card` (site sky and weather photo). A share menu on each index.

**Home page.** A new "Tools" section on the home page (Noise view) with two rows, Curve blocks and Folk indexes, each with one line and an arrow. Exact placement decided in Paper.

**Look.** Same visual language as Curve blocks: white rounded cards on the sky, Geist Mono for numbers, selected states with a colour ring and glow (never a black outline), motion that eases in, charts that draw and rise, numbers that count up. Night mode through the existing tone shell. The writing pages' top bar and footer.

## Copy

Claude drafts all copy from the research notes; Angad edits before merge. Sentence case, no em or en dashes, plain and specific. Live figures (latest reading, change, our lead times) come from templates, never hand-typed. Claims seen only in search snippets are re-checked; anything still unconfirmed is marked "reportedly" or left out. A unit test fails on any em or en dash in index content.

Research notes with every source: `~/Library/Application Support/Claude/side-session-notes/local_0a220191-2f2a-412e-90c3-077cd7208495/research-{consumer,industrial,events}.md`.

## Also touched

- `sitemap.ts`, `llms.txt` and `llms-full.txt` gain the index pages; page metadata through `pageMetadata`.
- `vercel.json` gains a weekday `/api/cron/indexes`.

## Process

1. Angad approves this doc.
2. Design the intro, one tier 1 index, one story index, phone and night, the share card and the home page Tools section in Paper; Angad approves.
3. Implementation plan, written only after the Paper designs are approved, so interface tasks follow the designs. Then TDD on `feat/indexes`, a PR, no merge without Angad.

## Left to the builder

- File layout, following `lib/curve` and `components/curve` conventions.
- Whether to import Curve's chart primitives directly or lift them into a shared folder (without changing Curve's behaviour).
- Exact cache and timeout numbers.

# Curve blocks — design

Date: 2026-11-29. Status: approved in Paper by Angad, build next.
Paper: file "1tx website", page "Curve blocks" (boards "v2 / front end open", "v2 / belly open", "v2 / long end open", "v2 / blocks states", "v2 / compare", "Share PNG / long end signal").
Prototype maths: `docs/curve-blocks/prototype/` (Python; `live.py`, `dynamic.py`, `charts_live.py`, `expect.py`, `compare_charts.py`).

## What it is

A live page at `1tx.dev/curve` that reads the US Treasury yield curve as a chain of forward-rate **blocks** and answers three questions: what the market is pricing, how unusual that is, and what changed. Based on a video about trading the curve in blocks (front end, belly, long end). Educational, not trading advice.

## Non-negotiables

- **Live and dynamic.** Every number, label, date marker, shortcut pill and sentence comes from data. Nothing on the page is edited by hand to stay current. The only fixed content is two historical teaching examples (the 2026 oil-shock STIR walkthrough and the Sep 2024 → Jan 2025 steepener row).
- **No LLM text.** Sentences are templates filled from computed values. If a value is missing, its line is hidden.
- **Free data only.** FRED CSV (`https://fred.stlouisfed.org/graph/fredgraph.csv?id=SERIES&cosd=YYYY-MM-DD`, no key) and the Fed's FOMC calendar page (`https://www.federalreserve.gov/monetarypolicy/fomccalendars.htm`).
- **Copy:** short titles, sentence case, no all-caps labels, no em dashes (ranges read "5 to 10"), UI text in Instrument Sans. Clear signal over prose. Errors are one plain line ("Something went wrong on my end. Try again in a minute.").
- **Numbers in Geist Mono.** A deliberate exception to the site's no-mono rule, approved in the Paper design: this is a data tool and aligned figures carry the signal. Mono is used only for numbers, tenors and dates in data positions.
- **Day and night.** The page lives inside `ToneShell` with the sky, top bar, kit bar and footer. Colours come from tokens with day and night values; all text passes WCAG AA in both.
- **Motion:** sections and panels ease open; lines draw in, bars and blocks rise; headline numbers count up; respects `prefers-reduced-motion`.
- **Selected states:** never a black outline. Segment tabs use a ring and glow in their own colour; neutral selections use a soft ink ring and lift shadow.
- **Share:** only signals and the blocks chart are shareable (three segment signals, bills vs SOFR, curve move, steepener watch, what the market expects, blocks). Explainers (STIR walkthrough, long-end decomposition) are not.

## Data

FRED series (daily unless noted): `DGS1MO DGS3MO DGS6MO DGS1 DGS2 DGS3 DGS5 DGS7 DGS10 DGS20 DGS30` (Treasury constant maturity), `DFEDTARU DFEDTARL` (Fed target range), `EFFR IORB SOFR`, `DFII10` (10Y real), `T10YIE` (10Y breakeven), `T5YIFR` (5y5y inflation), `THREEFYTP10` (Kim–Wright 10Y term premium). History from 2014-01-01.

Freshness: fetches use the Next data cache with a one-day revalidate and a `curve` cache tag. A Vercel cron at 13:00 UTC on weekdays (after FRED posts the prior day) calls `/api/cron/curve`, which revalidates the tag. FOMC calendar is cached the same way.

As-of date: the latest date on which DGS2, DGS5, DGS10 and DGS30 all have values, unless the URL sets one.

## Maths (all verified against live data on 2026-11-25)

- **Forward** between maturities a<b (years): `((1+Sb)^b / (1+Sa)^a)^(1/(b−a)) − 1`, rates in decimal, annual compounding. A block named `AyBy` starts at A and lasts B.
- **Cuts:** Classic `[1,2,5,10,30]`; Every tenor = all 11 maturities; Yearly = 1..30 on a PCHIP-smoothed spot curve (linear interpolation saw-teeths); Custom = Classic plus user cuts (any tenor 1M–29Y, linear interpolation between quoted maturities).
- **Signals:** value's percentile within the last 10 years of daily history. Labels with hysteresis: enter "high" label at ≥85th, leave below 75th; enter "low" label at ≤15th, leave above 25th; otherwise "Usual". Alerts are label changes inside the compare window.
  - Front end: `DGS2 − Fed midpoint` (bp). High = "Stretched", low = "Stretched low".
  - Belly: `2·DGS5 − DGS2 − DGS10` (bp). High = "Cheap", low = "Rich".
  - Long end: `THREEFYTP10` (%). High = "Stretched", low = "Low".
  - Bill supply: `DGS1MO − SOFR` (bp), history since SOFR began (2018-04-03).
- **Fed path read:** `1Y − Fed mid` and `1Y1Y − Fed mid`; moves = round(bp/25).
- **What the market expects:** forwards for next month, 1–3M, 3–6M, 6–12M, year 2, year 3 from `DGS1MO DGS3MO DGS6MO DGS1 DGS2 DGS3`, each vs Fed mid. Headline = moves label of the 6–12M slice. Next-meeting chip: months 1–3 slice ≥ +12.5bp → "Hike priced for {d MMM}", ≤ −12.5 → "Cut …", else "Hold …"; hidden if no future meeting is published. Year-ago path drawn dashed. Table: year-2 slice vs Fed at 1 year ago, compare date, now.
- **Moves label:** n = round(bp/25): 0 → "No change", else "~{|n|} hike(s)" / "~{|n|} cut(s)".
- **Curve move class** (2Y change s2, 30Y change s30, bp): s2<0<s30 "Steepening twist"; s2>0>s30 "Flattening twist"; |s30−s2|<5 "Parallel rise/fall"; both ≥0: slope>0 "Bear steepener" else "Bear flattener"; else s2<s30 "Bull steepener" else "Bull flattener".
- **Steepener watch:** window changes in Fed mid, DGS3MO, DGS30. Warning when Fed mid fell and DGS30 rose ("Warning · steepening twist"); else "No warning · {move class}".
- **Belly pull:** OLS of daily ΔDGS5 on ΔDGS2 and ΔDGS30 over the compare window; share = βᵢ·cov(xᵢ,y) normalised.
- **Long-end split:** 10Y = DFII10 + T10YIE; term premium shown separately.
- **STIR priced vs delivered:** monthly from 2015: priced = `DGS1 − Fed mid` (bp); delivered = mean Fed mid over the next 12 months − Fed mid; surprise = delivered − priced; last 12 months "not known yet".
- **Fed moves:** changes in DFEDTARU, snapped to the FOMC decision day 0–3 days before. **Episodes** ("Jump to", Custom pills) = first move of each cycle, newest first, label "First hike/cut, {Mmm YYYY}".
- **Chart annotations:** the window's 2Y low and each Fed move inside the window.
- **Compare:** `?asof=YYYY-MM-DD&vs=1w|1m|3m|ytd|1y|5y|YYYY-MM-DD`. Default vs = 3m. Compare date = latest data date on or before (as-of − window). Y-axes fit both curves.

## Page (top to bottom)

1. Site top bar (existing chrome) and header: title "Curve blocks", one-line subtitle; as-of picker (calendar with no-data days greyed, "Jump to" episodes) and timeframe chips (1W 1M 3M YTD 1Y 5Y, Pick a date); caption "vs {date} · dashed lines show then".
2. **Blocks** card: chart (spot line + dots, block bars coloured by segment, dashed then-curve and then-block lines), legend, share. Detail panel for the selected block: name, rate, "years A to B", how-it-chains (spot + block = longer spot), since-compare change, vs spot, 1-year percentile. Cuts row: chips with ×, "+ Add a cut" picker (input + suggestions + preview of the two new blocks), preset segmented control Classic / Every tenor / Yearly / Custom. Hover tooltip on blocks.
3. **Any forward**: two dropdown pickers (start, length) → block name and rate; common-block chips.
4. **Segment switcher**: three buttons (Front end / Belly / Long end) with headline value, caption and stretch meter. Selecting one swaps the section below with an ease.
5. **Front end section:** signal strip (shareable); What the market expects (shareable); 2Y vs the Fed chart with timeframe chips 3M/YTD/2Y/10Y/Custom (custom range popover with from/to and episode pills) and pricing panel; Bills vs SOFR (ladder 1M/3M/6M/1Y minus SOFR with percentiles, 1M spread chart, SOFR/EFFR/IORB, shareable); STIR priced vs delivered + walkthrough.
6. **Belly section:** signal strip; rich-or-cheap card (fly chart with 10-year 25th–75th band, formula with live numbers, pull split, trade note).
7. **Long end section:** signal strip; inside-the-10Y card (real + breakeven split bar, term premium chart since Jul 2024 with the Sep–Dec 2024 cuts shaded); steepener watch (shareable).
8. **Curve move** card (shareable): per-tenor change bars coloured by segment, spreads table (2s10s, 2s30s, 3m30s, 5s30s now and change), six move-type tiles with the current one highlighted.
9. Footer: data series list and method notes.

Colours: ink `#101A2E`; front end `#D9612A`; belly `#2F8A63`; long end `#3B4FC4`; frosted cards `#FFFFFF8C` with `#FFFFFFCC` 1px border, radius 28; site sky background.

## Sharing

Share button opens: Copy as image (PNG to clipboard), Download PNG (1200×675, date and source), Copy link (opens the same view and dates, `#section` anchor). PNGs are rendered server-side by `next/og` from the same snapshot data.

## Out of scope

Phone and night layouts are designed during the build to match the site's existing responsive and night conventions. Meeting-by-meeting odds (no futures data). Term OIS.

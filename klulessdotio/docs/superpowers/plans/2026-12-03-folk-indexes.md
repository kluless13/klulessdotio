# Folk indexes Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build 1tx.dev/indexes: 14 folk indexes plus the Sahm rule yardstick, each with real, credited data, a side list to switch between them, a range picker, our labelled lead times, night mode, phone layout and share cards; plus a Tools section on the home page.

**Architecture:** Server pages read FRED and SEC EDGAR through Next's data cache (one day, tag `indexes`), like Curve blocks. Pure functions in `lib/indexes` turn series into lead times, headlines and chart data; static sourced data lives in typed content files. Client components in `components/indexes` draw charts with Curve's chart primitives and handle the range picker and slide.

**Tech Stack:** Next.js 14 app router, React 18, TypeScript, framer-motion, Vitest (jsdom), Playwright, `next/og` for share PNGs.

**Spec:** `docs/superpowers/specs/2026-12-03-folk-indexes-design.md`. Designs: Paper file "1tx website", page "Folk indexes" (7 boards). Research with every source: `~/Library/Application Support/Claude/side-session-notes/local_0a220191-2f2a-412e-90c3-077cd7208495/research-{consumer,industrial,events}.md`.

## Global Constraints

- All paths below are relative to the app folder `klulessdotio/` inside the repo.
- Copy is sentence case, no em or en dashes, no generic LLM-sounding text. Live figures come from templates, never typed by hand.
- Never invent a number. Every static data point carries its own source URL. Unconfirmed claims say "reportedly" or are left out.
- No Big Mac index, no hot waitress index.
- Curve blocks must not change behaviour. Importing its primitives is fine; editing `lib/curve` or `components/curve` is allowed only for a pure move (Task 8 lifts the card asset loader).
- Fixtures: `INDEXES_FIXTURE_DIR` swaps the network for saved files, dev and test only, never when `NODE_ENV === "production"`.
- SEC requests send `User-Agent` from env `SEC_USER_AGENT`, falling back to `1tx.dev folk indexes (https://1tx.dev)`. No email is ever hardcoded.
- Repo is public: no secrets. Never stage `tsconfig.json` or build folders. Commit with `git commit --only -- <paths>`. Commit messages end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Colours copy Curve's tokens in `app/curve/curve.css`. Line A is `#b84d1c` by day and `#f08a55` by night; line B is `#3b4fc4` by day and `#8c9bf5` by night. Recession shading is ink at 7% by day and white at 8% by night. Selected states are a colour ring and glow, never a black outline.
- Fonts: Instrument Sans for text, Geist Mono (loaded in the route layout like `app/curve/layout.tsx`) for numbers, Newsreader italic for the "Stories and superstitions" heading only.

## Review Focus

1. **A source is down or returns junk** (FRED 500, SEC 403 without a good User-Agent, empty CSV): that panel shows "The data source didn't answer. Try again later." and the rest of the page renders. Test in Task 5.
2. **A custom range outside the series or reversed** (`?from=2030-01&to=1999-01`, garbage strings): falls back to the default preset, never throws or renders an empty chart. Test in Task 4.
3. **Short series** (copper from 1992, truck freight from 2000, haircuts from 1990, Hanes ending 2025Q3): chips longer than the series are hidden, lead tiles say "no data" for recessions before the series starts, and "All" is the default when the series is under 20 years. Tests in Tasks 2 and 4.
4. **Unknown slug** (`/indexes/big-mac`, `/api/indexes/card?id=../x`): 404, nothing from the request reaches a file path. Tests in Tasks 6 and 8.
5. **The latest month is inside a recession or the series has a gap** (USREC = 1 at the end, a missing month mid-series): spans close at the series end, smoothing skips gaps instead of averaging across them. Test in Task 2.

---

### Task 1: Fetching FRED and SEC data, with fixtures

**Files:**
- Create: `lib/indexes/types.ts`, `lib/indexes/fetch.ts`, `lib/indexes/fred.ts`, `lib/indexes/sec.ts`, `lib/indexes/fixtureFetch.ts`
- Create fixtures: `tests/fixtures/indexes/fred/{USREC,SAHMREALTIME,IPG336214S,IPN336213S,IPN32221S,HTRUCKSSAAR,TRUCKD11,FRGSHPUSM649NCIS,PCOPPUSDM,RSHPCS,RSXFS,CES8081200001}.csv` (download each from `https://fred.stlouisfed.org/graph/fredgraph.csv?id=<ID>&cosd=1970-01-01`), `tests/fixtures/indexes/sec/CIK{0000935419,0001359841,0001001250}.json` (from `https://data.sec.gov/api/xbrl/companyfacts/CIK<10 digits>.json`, trimmed to the three revenue tags to keep them small)
- Test: `tests/unit/indexes-fetch.test.ts`

**Interfaces:**
- Produces:
  - `type Point = { month: string; value: number }` (month is `YYYY-MM`; quarterly points use the quarter's last month, so 2019Q3 is `2019-09`). `type Series = readonly Point[]`, sorted ascending, no duplicates.
  - `fetchFred(id: string, fetcher?: typeof fetch): Promise<Series>`: CSV from `fredgraph.csv?id=<id>&cosd=1970-01-01`, parsed with `parseFredCsv` from `lib/curve/fred`, cached `{ next: { revalidate: 86400, tags: ["indexes"] } }`.
  - `fredAvailable(fetcher?: typeof fetch): Promise<boolean>`: fetches `USREC` with `cache: "no-store"`; true when it parses to at least one point.
  - `parseRevenue(json: unknown): Series`: quarterly revenue from company facts.
  - `fetchRevenue(cik: string, fetcher?: typeof fetch): Promise<Series>`: URL `https://data.sec.gov/api/xbrl/companyfacts/CIK${cik.padStart(10, "0")}.json`, header `User-Agent` per Global Constraints, same cache options.
  - `fixtureDir(env?)` and `fixtureFetch(dir): typeof fetch` mirroring `lib/curve/fixtureFetch.ts`, answering `fred/<ID>.csv` (ID must match `/^[A-Z0-9]+$/`) and `sec/CIK<10 digits>.json`, 404 for anything else.
  - `fetchText(url: string, init: RequestInit, fetcher: typeof fetch): Promise<string>` in `fetch.ts`: 8000 ms per try, retries after 400 and 1200 ms on 429, 5xx or network errors, using `withTimeout` from `lib/timeout`.

- [ ] **Step 1: Write the failing tests**

```ts
it("parses FRED rows into months and drops '.' values", async () => {
  const fetcher = vi.fn(async () => new Response("observation_date,X\n2024-01-01,1.5\n2024-02-01,.\n2024-03-01,2\n"))
  expect(await fetchFred("X", fetcher)).toEqual([{ month: "2024-01", value: 1.5 }, { month: "2024-03", value: 2 }])
  expect(fetcher.mock.calls[0][1]).toMatchObject({ next: { revalidate: 86400, tags: ["indexes"] } })
})
it("retries a 503 then succeeds", async () => { /* 503, then 200: one result, two calls */ })
it("does not retry a 404", async () => { /* rejects after one call */ })
it("stitches quarterly revenue across tags, by frame, deriving Q4 from the annual figure", () => {
  // Facts: Revenues CY2019Q1..Q3 = 10, 11, 12 (frames CY2019Q1..Q3);
  // RevenueFromContract... annual frame CY2019 = 50;
  // SalesRevenueNet frame CY2018Q4 = 9
  expect(parseRevenue(facts)).toEqual([
    { month: "2018-12", value: 9 }, { month: "2019-03", value: 10 }, { month: "2019-06", value: 11 },
    { month: "2019-09", value: 12 }, { month: "2019-12", value: 17 },
  ])
})
it("returns an empty series for junk JSON", () => expect(parseRevenue({ nope: 1 })).toEqual([]))
it("sends the SEC User-Agent and never an email by default", async () => { /* header === "1tx.dev folk indexes (https://1tx.dev)" */ })
it("RCI fixture covers 2010Q1 to 2026Q2", async () => {
  const s = await fetchRevenue("935419", fixtureFetch("tests/fixtures/indexes"))
  expect(s[0].month).toBe("2010-03"); expect(s.at(-1)!.month).toBe("2026-06")
})
it("fixtureFetch is off in production and refuses ids with path characters", () => { /* fixtureDir({NODE_ENV:"production", INDEXES_FIXTURE_DIR:"x"}) === null; id=../USREC → 404 */ })
```

- [ ] **Step 2: Run** `npx vitest run tests/unit/indexes-fetch.test.ts`. Expected: FAIL, modules not found.
- [ ] **Step 3: Implement** the files above. `parseRevenue`: read `facts["us-gaap"][tag].units.USD` for the three tags in the order `RevenueFromContractWithCustomerExcludingAssessedTax`, `Revenues`, `SalesRevenueNet`; keep facts whose `frame` matches `/^CY\d{4}Q[1-4]$/` (first tag wins per frame); for each year with an annual frame `CY\d{4}` and Q1 to Q3 present but no Q4, Q4 = annual minus Q1 to Q3. Validate shape with zod; anything else gives `[]`.
- [ ] **Step 4: Run** the test file. Expected: PASS.
- [ ] **Step 5: Commit** `feat: fetch FRED and SEC data for folk indexes`.

### Task 2: Recessions, smoothing and our lead times

**Files:**
- Create: `lib/indexes/months.ts`, `lib/indexes/recessions.ts`, `lib/indexes/leads.ts`
- Test: `tests/unit/indexes-leads.test.ts`

**Interfaces:**
- Consumes: `Point`, `Series` (Task 1).
- Produces:
  - `addMonths(month: string, n: number): string`, `monthsBetween(a: string, b: string): number`.
  - `smooth3(series: Series): Series`: centred 3-month mean; a point is kept only when both neighbours are the adjacent calendar months (gaps are not averaged across).
  - `type Recession = { peak: string; start: string; trough: string; label: string }`: `start` is the first USREC = 1 month, `peak` the month before it, `trough` the last USREC = 1 month (or the series' last month if still 1). `label` is the start year, e.g. `"1980"`.
  - `recessions(usrec: Series, since?: string): Recession[]`.
  - `type Lead = { recession: Recession; months: number | null; result: "lead" | "no clear peak" | "no data" }`.
  - `peakLeads(series: Series, recs: Recession[], opts?: { smooth?: boolean }): Lead[]` (smooth defaults true; quarterly series pass false). Only recessions starting in 1980 or later.
  - `troughLeads(series: Series, recs: Recession[], opts?): Lead[]` (months negative = before the trough).
  - `shareRose(share: Series, recs: Recession[]): { rose: number; total: number }`: compares the value at `peak` with the value at `trough`, counting only recessions the series covers.
  - `leadSummary(leads: Lead[]): string`, e.g. `"Peaked 6 to 18 months before 5 of the 6 recessions since 1980."`; when none count: `"No clear peak before any of the N recessions it covers."`

Peak rule (copy exactly):

```ts
// For each recession since 1980: window = [start - 24, start], but never at or before the previous recession's trough.
// No data at window start or at `start` → "no data". Peak = highest smoothed point in the window.
// Counts only if the peak is not the window's first or last month AND (peak - valueAtStart) / peak >= 0.03.
// months = monthsBetween(peakMonth, start).
```

Trough rule: window `[trough - 24, trough + 12]`, lowest smoothed point, not on either edge, and the series rises at least 3% from it within the following 12 months.

- [ ] **Step 1: Write the failing tests**, using the Task 1 FRED fixtures for real results:

```ts
const months = (leads: Lead[]) => leads.map((l) => [l.recession.label, l.result === "lead" ? l.months : l.result])
it("RV shipments", () => expect(months(peakLeads(rv, recs))).toEqual([["1980", 18], ["1981", 9], ["1990", 6], ["2001", 15], ["2008", "no clear peak"], ["2020", 10]]))
it("heavy trucks", () => expect(months(peakLeads(trucks, recs))).toEqual([["1980", 15], ["1981", "no clear peak"], ["1990", 20], ["2001", 18], ["2008", 21], ["2020", 7]]))
it("copper says no data before 1992", () => expect(months(peakLeads(copper, recs))).toEqual([["1980", "no data"], ["1981", "no data"], ["1990", "no data"], ["2001", 7], ["2008", 4], ["2020", "no clear peak"]]))
it("boxes", () => /* 1980 21, 1981 7, 1990/2001/2008 no clear peak, 2020 22 */)
it("truck freight", () => /* 2008 no clear peak, 2020 7, earlier no data */)
it("haircuts", () => /* 2001 and 2008 no clear peak, 2020 2, earlier no data */)
it("lipstick share rose in 3 of 3 recessions since 1992", () => expect(shareRose(share, recs)).toEqual({ rose: 3, total: 3 }))
it("summary", () => expect(leadSummary(peakLeads(rv, recs))).toBe("Peaked 6 to 18 months before 5 of the 6 recessions since 1980."))
it("1981 window starts after the 1980 trough", () => { /* synthetic: high in 1980-03, lower bump in 1981-01 → 1981 lead counts from the bump */ })
it("a recession still running at the series end closes at the last month", () => { /* USREC ends ...,0,1,1 → trough = last month */ })
it("smooth3 does not average across a gap", () => { /* 2020-01, 2020-02, 2020-04 → only points with both neighbours */ })
```

- [ ] **Step 2: Run** `npx vitest run tests/unit/indexes-leads.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement** the three files to the rules above.
- [ ] **Step 4: Run** the test file. Expected: PASS. If a real-data case is off by one, the rule is wrong, not the expectation: the expectations come from the reference script behind the approved designs.
- [ ] **Step 5: Commit** `feat: lead-time calculation for folk indexes`.

### Task 3: Catalogue and content

**Files:**
- Create: `lib/indexes/catalogue.ts`, `lib/indexes/content/` with one file per index (`sahm.ts`, `rv.ts`, `trucks.ts`, `lipstick.ts`, `copper.ts`, `boxes.ts`, `freight.ts`, `haircuts.ts`, `stripper.ts`, `underwear.ts`, `champagne.ts`, `skyscrapers.ts`, `waffle-house.ts`, `hemline.ts`, `super-bowl.ts`) and `content/index.ts`
- Test: `tests/unit/indexes-content.test.ts`

**Interfaces:**
- Produces:
  - `type Tier = "yardstick" | "lead" | "data" | "story"`.
  - `type Source = { label: string; url: string }`.
  - `type Panel = { label: string; source: { kind: "fred"; id: string } | { kind: "sec"; cik: string } | { kind: "share"; num: string; den: string }; color: "a" | "b"; quarterly?: boolean; note?: string }`.
  - `type TimelineEvent = { date: string /* YYYY-MM or YYYY */; title: string; text: string; source: Source }`.
  - `type IndexDef = { slug: string; name: string; tier: Tier; hook: string; listNote?: string; panels: Panel[]; leadMode?: "peak" | "share-rose"; timeline?: TimelineEvent[]; measures: string; origin: string; right: string; wrong: string; chartNote?: string; sources: Source[] }`.
  - `INDEXES: readonly IndexDef[]` in this order: `sahm`, then tier lead `rv-shipments`, `heavy-trucks`, `lipstick`, `copper`, `cardboard-boxes`, `truck-freight`, `haircuts`, then tier data `stripper`, `mens-underwear`, `champagne`, `skyscrapers`, `waffle-house`, then tier story `hemline`, `super-bowl`. (Matches the approved side list.)
  - `indexBySlug(slug: string): IndexDef | null`.
  - Static data: `CHAMPAGNE: { year: number; bottles: number; source: Source }[]`, `TOWERS: { name: string; announced: string; opened: string; peak: string | null; pending?: boolean; source: Source }[]` (the 14 rows from Barr, Mizrach and Mundra, Tables 1 and 2, plus Jeddah Tower as pending), `STORMS: { date: string; storm: string; level: "green" | "yellow" | "red" | null; text: string; source: Source }[]`, `GAMES: { n: number; date: string; winner: string; side: "NFL" | "AFL"; spReturn: number; provisional?: boolean; source: Source }[]` (59 completed games 1967 to 2025 plus 2026 provisional).
  - `superBowlTally(games): { hits: number; total: number; up: number }`.

Content is transcribed from the research notes, sources and all. Panels follow spec "The list": RV `IPG336214S` (a) + `IPN336213S` (b); boxes `IPN32221S` with `chartNote` on the Jan 2025 break; trucks `HTRUCKSSAAR`; freight `TRUCKD11` (a) + `FRGSHPUSM649NCIS` (b); copper `PCOPPUSDM`; lipstick share `RSHPCS`/`RSXFS` (a) plus Estée Lauder SEC `1001250` (b, quarterly); haircuts `CES8081200001`; stripper RCI SEC `935419` with the Bombshells note; underwear Hanes SEC `1359841` with the Champion sale (2024) and series end (Q3 2025) notes; sahm `SAHMREALTIME`.

- [ ] **Step 1: Write the failing tests**

```ts
it("has the yardstick and 14 indexes in tier order", () => {
  expect(INDEXES.map((i) => i.tier)).toEqual(["yardstick", ...Array(7).fill("lead"), ...Array(5).fill("data"), "story", "story"])
})
it("never mentions the Big Mac or hot waitress index", () => expect(JSON.stringify(INDEXES).toLowerCase()).not.toMatch(/big mac|waitress/))
it("has no em or en dashes anywhere in content", () => {
  expect(JSON.stringify([INDEXES, CHAMPAGNE, TOWERS, STORMS, GAMES])).not.toMatch(/[\u2013\u2014]/)
})
it("every source is an https url", () => { /* walk every Source object */ })
it("every live index has at least one panel", () => {})
it("the Super Bowl tally matches Koppett's rule", () => expect(superBowlTally(GAMES.filter((g) => !g.provisional))).toEqual({ hits: 39, total: 59, up: 44 }))
it("lists 14 record towers plus Jeddah as pending", () => {})
it("indexBySlug rejects unknown slugs", () => expect(indexBySlug("big-mac")).toBeNull())
```

- [ ] **Step 2: Run** `npx vitest run tests/unit/indexes-content.test.ts`. Expected: FAIL.
- [ ] **Step 3: Write** the catalogue and content files. Copy follows the Paper boards (RV hook: "When people stop buying campers, a slowdown is often close. Factories feel it first."). Tally rule: `side === "NFL"` predicts up; a hit is `(spReturn > 0) === (side === "NFL")`; `up` counts `spReturn > 0`.
- [ ] **Step 4: Run** the test file. Expected: PASS.
- [ ] **Step 5: Commit** `feat: folk indexes catalogue and sourced content`.

### Task 4: Range picker logic

**Files:**
- Create: `lib/indexes/range.ts`
- Test: `tests/unit/indexes-range.test.ts`

**Interfaces:**
- Consumes: `addMonths`, `monthsBetween`, `Recession` (Task 2).
- Produces:
  - `type Preset = "5y" | "10y" | "20y" | "all"`; `type Range = { preset: Preset | "custom"; from: string; to: string }`.
  - `presetsFor(first: string, last: string): Preset[]`: a preset is offered only if the series is longer than it; `"all"` always.
  - `defaultPreset(first, last): Preset`: `"20y"` when offered, else `"all"`.
  - `parseRange(params: { range?: string; from?: string; to?: string }, first: string, last: string): Range`: `range` is a preset or `custom`; custom needs `from < to`, both `YYYY-MM`, both inside `[first, last]`, at least 12 months apart; anything invalid falls back to `defaultPreset`.
  - `rangeQuery(range: Range): string` (empty for the default preset, else `?range=10y` or `?range=custom&from=…&to=…`).
  - `jumpPills(recs: Recession[], first: string, last: string): { label: string; from: string; to: string }[]` for 1990, 2001, 2008 and Covid (label "Covid"), each from `peak - 24` to `trough + 24`, clipped to the series, only when the series covers the recession.

- [ ] **Step 1: Write the failing tests**: presets for RV (`1972-01`..`2026-10`) are all four; for a 7-year series `["5y","all"]` with default `"all"`; `parseRange({ range: "custom", from: "2030-01", to: "1999-01" }, …)` gives the default; garbage strings give the default; a valid custom round-trips through `rangeQuery`; jump pills skip recessions before the series starts.
- [ ] **Step 2: Run** `npx vitest run tests/unit/indexes-range.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement** `lib/indexes/range.ts`.
- [ ] **Step 4: Run** the test file. Expected: PASS.
- [ ] **Step 5: Commit** `feat: range picker logic for folk indexes`.

### Task 5: Loading an index page's data

**Files:**
- Create: `lib/indexes/load.ts`, `lib/indexes/headline.ts`
- Test: `tests/unit/indexes-load.test.ts`

**Interfaces:**
- Consumes: Tasks 1 to 4.
- Produces:
  - `type PanelData = { panel: Panel; series: Series; failed: boolean }`.
  - `type Headline = { value: string; caption: string; noRecession: boolean } | null`. `headline(def, panels, recs)`: for live indexes, the change from the highest point in the last 5 years of panel 0 to its latest point, with a true minus sign `−` and no decimals (`"\u221259%"`), caption `"{panel label, first letter lower case} since {Mon YYYY}"` plus `", with no recession"` when no recession started after the peak (`noRecession: true`). For `sahm`: the latest value to 2 decimals, caption `"latest reading, {Mon YYYY}"`. Null when panel 0 failed or for static and story tiers.
  - `type IndexView = { def: IndexDef; panels: PanelData[]; recessions: Recession[]; leads: Lead[] | null; troughs: Lead[] | null; rose: { rose: number; total: number } | null; headline: Headline; first: string | null; last: string | null }`.
  - `loadIndex(slug: string): Promise<IndexView | null>`: null for an unknown slug. Fetches USREC and every panel with `Promise.allSettled`; a rejected or empty panel is `failed: true`. USREC failing means no shading and `leads: null`, but panels still show. Never throws. Uses `fixtureFetch` when `fixtureDir()` is set.
  - `loadScoreboard(): Promise<{ slug: string; name: string; leads: Lead[] | null; rose: { rose: number; total: number } | null }[]>` for the 7 tier lead indexes.
  - `FAILED_LINE = "The data source didn't answer. Try again later."`

- [ ] **Step 1: Write the failing tests** with `vi.stubEnv("INDEXES_FIXTURE_DIR", "tests/fixtures/indexes")`: RV headline is `{ value: "\u221259%", caption: "travel trailers since Jan 2022, with no recession", noRecession: true }`; RV leads match Task 2; unknown slug gives null; with a fetcher that 500s for `IPN336213S` only, panel 1 is `failed` and panel 0 loads; with USREC failing, `recessions` is `[]` and `leads` is null; `hemline` loads with no panels and no fetch calls; scoreboard has 7 rows in catalogue order.
- [ ] **Step 2: Run** `npx vitest run tests/unit/indexes-load.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement** `load.ts` and `headline.ts`.
- [ ] **Step 4: Run** the test file. Expected: PASS.
- [ ] **Step 5: Commit** `feat: load folk index pages`.

### Task 6: Routes, layout, side list and the index card

**Files:**
- Create: `app/indexes/layout.tsx`, `app/indexes/indexes.css`, `app/indexes/page.tsx`, `app/indexes/[slug]/page.tsx`, `app/indexes/template.tsx`
- Create: `components/indexes/SideList.tsx`, `components/indexes/IndexHeader.tsx`, `components/indexes/IndexChart.tsx`, `components/indexes/RangeChips.tsx`, `components/indexes/LeadTiles.tsx`, `components/indexes/StoryCard.tsx`, `components/indexes/Sources.tsx`, `components/indexes/Scoreboard.tsx`
- Modify: `components/ToneShell.tsx` (add `"indexes"` to `ShellClass` only)
- Test: `tests/unit/indexes-components.test.tsx`

**Interfaces:**
- Consumes: `IndexView`, `loadIndex`, `loadScoreboard`, `parseRange`, `presetsFor`, `jumpPills`, `rangeQuery`, `INDEXES`, `FAILED_LINE`; `Axis`, `LinePath`, `linear`, `niceDomain` from `components/curve/charts`; `Num` from `components/curve/Num`.
- Produces:
  - `SideList({ current: string | null })`: client; groups by tier with headings "The yardstick", "Real data, our lead times" (right label "called"), "Real data", "Stories and superstitions" (Newsreader italic, top rule). Each row is a `next/link` with `aria-current="page"` when current; right column shows `listNote` (e.g. "5 of 6", "RCI filings"). Under 760px wide it is a horizontal scroll row of chips.
  - `IndexChart({ panels, recessions, range, peak? })`: client SVG, `viewBox="0 0 870 310"`, width 100%; recession rects; one line per panel coloured `var(--ix-a)` or `var(--ix-b)` (panel b at 85% opacity, 1.5px); the headline peak circled when inside the range; latest point dot; right-hand y ticks from `niceDomain`; x ticks every 4 years (2 for ranges under 10 years). A failed panel draws nothing and its legend entry shows `FAILED_LINE`. Lines draw in with `LinePath`.
  - `RangeChips({ slug, range, presets, pills, first, last })`: client; chips 5Y, 10Y, 20Y, All, Custom; Custom opens a popover with From and To `type="month"` fields, "Jump to" pills and one plain error line; changes call `router.replace(`/indexes/${slug}${rangeQuery(next)}`, { scroll: false })`.
  - `LeadTiles({ leads, troughs, summary })`: under the tiles, one line from `troughSummary(troughs)` (add to `leads.ts`, tested in Task 2: `"Its low came 2 to 9 months before the end of 3 of the 6 recessions since 1980."`, with "after" for positive months and `"No clear low around any of the N recessions it covers."` when none count). One tile per recession with year, months (counted up with `Num`) and a bar scaled to 24 months; "no clear peak" tiles use the muted variant; header shows the "Our calculation" pill with an info popover explaining the rule in two sentences. Lipstick shows "The share rose during {rose} of {total} recessions since 1992." instead.
  - `StoryCard({ def })`: 2x2 grid "What it measures", "Where it came from", "What it got right", "What it got wrong"; one column on phones, folded sections as on the phone board.
  - `Sources({ sources })`: links, `rel="noopener noreferrer"`, new tab.
  - `Scoreboard({ rows })`: rows = tier lead indexes, columns 1980, 1981, 1990, 2001, 2008, 2020; filled pip for a lead, hollow for no clear peak, dash for no data; "How early" column = the lead range; key below.
  - `[slug]/page.tsx`: `generateStaticParams` from `INDEXES` minus `sahm` (14 paths), `dynamicParams = false`, `maxDuration = 30`, metadata `pageMetadata("/indexes/<slug>", "<name> index", def.hook)`. Renders `ToneShell className="indexes"`, the page header (title "Folk indexes", stats: 14 folk indexes, count with live data, last refreshed), `SideList`, the index card, `LeadTiles` (tier lead only), `StoryCard`, `Sources`.
  - `page.tsx` (intro): metadata `pageMetadata("/indexes", "Folk indexes", "Lipstick, cardboard boxes, Super Bowls. The odd things people swear can call a recession, checked against real data.")`; renders the Sahm card ("Start with the real one", chart since 1972 with the 0.5 trigger line) and the `Scoreboard`, matching the "intro with yardstick" board.
  - `template.tsx`: client; a `motion.div` keyed by pathname that slides 12px and fades in (`GROW`), still under reduced motion.

- [ ] **Step 1: Write the failing tests** (Testing Library): `SideList` marks the current row with `aria-current="page"` and renders the four headings in order; `IndexChart` renders one line per non-failed panel and `FAILED_LINE` for a failed one; recession rects equal recessions in range; `LeadTiles` shows "18" and "No clear peak" for RV and the summary text; `RangeChips` hides 20Y for a 15-year series; `Scoreboard` renders 7 rows by 6 columns; no rendered text contains `\u2013` or `\u2014`.
- [ ] **Step 2: Run** `npx vitest run tests/unit/indexes-components.test.tsx`. Expected: FAIL.
- [ ] **Step 3: Implement** to the Paper boards "RV shipments, desktop day", "desktop night", "phone day" and "intro with yardstick". `indexes.css` defines `.indexes` tokens for night (default) and for `:root.day .indexes:not([data-tone]), .indexes[data-tone="day"]`, copying `app/curve/curve.css`, and styles `.curve-axis`, `.curve-grid` and `.curve-axis-text` under `.indexes` so Curve's `Axis` works here.
- [ ] **Step 4: Run** the test file and `npx tsc --noEmit`. Expected: PASS, no type errors.
- [ ] **Step 5: Commit** `feat: folk indexes pages, side list and charts` (only the files above; not `tsconfig.json`).

### Task 7: Static and story visuals

**Files:**
- Create: `components/indexes/Timeline.tsx`, `components/indexes/TowersChart.tsx`, `components/indexes/ChampagneBars.tsx`, `components/indexes/StormList.tsx`, `components/indexes/SuperBowlStrip.tsx`
- Modify: `app/indexes/[slug]/page.tsx` (pick the visual by slug)
- Test: `tests/unit/indexes-visuals.test.tsx`

**Interfaces:**
- Consumes: `CHAMPAGNE`, `TOWERS`, `STORMS`, `GAMES`, `superBowlTally`, `TimelineEvent`, `Recession`.
- Produces:
  - `Timeline({ events, label })`. Hemline uses `"No data series exists, so here's the record."`; stripper shows its timeline under the RCI chart.
  - `TowersChart({ towers, recessions })`: one bar per tower from announced to opened over recession shading; Jeddah dashed as "pending".
  - `ChampagneBars({ points })`: one bar per sourced year, value in mono, source link per bar.
  - `StormList({ storms })`: green, yellow, red legend and the dated storms.
  - `SuperBowlStrip({ games })`: one dot per game, filled for a hit, hollow for a miss, side by colour, with the text "Right {hits} of {total} by Koppett's rule. The market simply rose {up} of {total}." 2026 drawn faded as provisional.

- [ ] **Step 1: Write the failing tests**: strip renders 60 dots with 39 hits among the 59 completed and the sentence with 39, 59 and 44; towers chart renders 15 bars with one dashed; hemline timeline renders its label and four events; every rendered link is https.
- [ ] **Step 2: Run** `npx vitest run tests/unit/indexes-visuals.test.tsx`. Expected: FAIL.
- [ ] **Step 3: Implement** to the "Hemline (story)" board style.
- [ ] **Step 4: Run** the test file. Expected: PASS.
- [ ] **Step 5: Commit** `feat: timelines and static charts for folk indexes`.

### Task 8: Share cards

**Files:**
- Create: `lib/curve/card/assets.ts` (moved unchanged from `app/api/curve/card/route.tsx`: `readAssets`, `assets()` and `sceneFile`), `lib/indexes/card.ts`, `app/api/indexes/card/route.tsx`, `components/indexes/ShareButton.tsx`
- Modify: `app/api/curve/card/route.tsx` (import `assets` from the new file; nothing else), `components/indexes/IndexHeader.tsx` (add the share button)
- Test: `tests/unit/indexes-card.test.ts`; `tests/unit/curve-card-route.test.ts` must still pass untouched.

**Interfaces:**
- Consumes: `CardImage`, `CARD_SIZE`, `SANS`, `MONO` (`lib/curve/card/layout`), `parseCardSky`, `cardSkyView`, `cardScene`, `cardSkyLayers`, `skyQuery` (`lib/curve/card/sky`), `cardTheme`, `copyImage`, `downloadImage`, `copyText` (`lib/curve/shareActions`), `loadIndex`, `leadSummary`, `indexBySlug`.
- Produces:
  - `indexCard(view: IndexView, today: string): CardContent | null`: `tone: "front"`, `title: def.name`, `chip: "False alarm, so far"` when `headline.noRecession` and the change is at or below −20%, else null; `value: headline.value`; `caption`: the headline caption without ", with no recession"; `read`: `leadSummary(leads)` for tier lead, else `def.hook`; `date`: `today` as "2 Dec 2026"; `footer: "1tx.dev/indexes"`; `note: "{Mon YYYY} to {Mon YYYY} · FRED {ids} · lead times are our calculation"` (SEC panels say "SEC filings"); `visual: { kind: "spark", values }` from panel 0 over the last 20 years. Null for story and static tiers and when panel 0 failed.
  - `GET /api/indexes/card?id=<slug>[&hour=&weather=]`: 404 unless `indexBySlug(id)` is a live index; 308 for any non-canonical spelling to `/api/indexes/card?id=<slug>` plus `skyQuery`; 503 with the plain line when loading fails; PNG with `cache-control: public, s-maxage=86400, stale-while-revalidate=86400`.
  - `ShareButton({ slug, name })`: menu with "Copy image", "Download image", "Copy link"; toasts reuse `ShareToast`.

- [ ] **Step 1: Write the failing tests**: `indexCard` for RV gives value `"\u221259%"`, chip `"False alarm, so far"`, footer `"1tx.dev/indexes"`; null for `hemline`; the route returns 404 for `id=../etc` and `id=hemline`, 308 for `id=rv-shipments&x=1`, 200 `image/png` for the canonical url with fixtures (mock `next/og` as the curve test does).
- [ ] **Step 2: Run** `npx vitest run tests/unit/indexes-card.test.ts tests/unit/curve-card-route.test.ts`. Expected: indexes FAIL, curve PASS.
- [ ] **Step 3: Move** the asset loader, then implement the card, route and button.
- [ ] **Step 4: Run** both test files. Expected: both PASS.
- [ ] **Step 5: Commit** `feat: share cards for folk indexes`.

### Task 9: Cron, sitemap, llms.txt and the home page Tools section

**Files:**
- Create: `app/api/cron/indexes/route.ts`, `components/noise/Tools.tsx`
- Modify: `vercel.json` (add `{ "path": "/api/cron/indexes", "schedule": "15 13 * * 1-5" }`), `lib/writing/feeds.ts` (add `INDEXES_URL`, `INDEXES_UPDATED = "2026-12-03"`, the intro and the 14 index pages in `sitemapEntries`, and a `## Folk indexes` section in `llmsTxt` after `## Curve`), `components/noise/NoiseView.tsx` (render `<Tools />` between the "What I can build" section and `<Projects />`), the home page CSS file that styles `.project` rows (only if the internal arrow needs a style)
- Test: `tests/unit/indexes-cron-route.test.ts`, `tests/unit/indexes-feeds.test.ts`, `tests/unit/noise-tools.test.tsx`

**Interfaces:**
- Consumes: `fredAvailable` (Task 1), `INDEXES` (Task 3).
- Produces:
  - Cron route, same shape as `app/api/cron/curve/route.ts`: 401 without `Bearer ${CRON_SECRET}` (timing-safe), 503 and no revalidation when `fredAvailable()` is false, else `revalidateTag("indexes")` and `{ ok: true }`.
  - `Tools()`: `<section className="block" aria-labelledby="tools">` with `<h2 className="label" id="tools">Tools</h2>` and two rows: "Curve blocks" (`/curve`, "The US yield curve in three blocks, live from FRED.") and "Folk indexes" (`/indexes`, "Odd recession signals, checked against real data."), each with an `ArrowRight` link. Same-site links, no `target`.

- [ ] **Step 1: Write the failing tests**: cron 401, 503 and 200 cases mirroring `tests/unit/curve-cron-route.test.ts`; `sitemapEntries([])` includes `https://1tx.dev/indexes` and `https://1tx.dev/indexes/rv-shipments` and not `/indexes/sahm`; `llmsTxt([])` contains `## Folk indexes`; `Tools` renders the heading and both links; `vercel.json` has the new cron.
- [ ] **Step 2: Run** the three test files. Expected: FAIL.
- [ ] **Step 3: Implement** the route, feeds changes, `Tools` and the NoiseView line.
- [ ] **Step 4: Run** the three files plus `npx vitest run tests/unit/content.test.ts`. Expected: PASS.
- [ ] **Step 5: Commit** `feat: folk indexes cron, sitemap and home page tools`.

### Task 10: End-to-end checks and the full run

**Files:**
- Create: `tests/e2e/indexes.spec.ts`
- Modify: `playwright.config.ts` (add `INDEXES_FIXTURE_DIR=tests/fixtures/indexes` to the web server command)

- [ ] **Step 1: Write the e2e spec**: `/indexes` shows "Start with the real one" and the scoreboard; clicking "RV shipments" in the side list goes to `/indexes/rv-shipments` and shows "\u221259%"; clicking 10Y sets `?range=10y` and Back returns to the default; an invalid custom range shows the error line and keeps the chart; `/indexes/hemline` shows "No data series exists, so here's the record."; `/indexes/big-mac` is 404; at 390px the side list is a horizontal row; the home page has a "Tools" heading linking to `/curve` and `/indexes`; no console errors on these pages.
- [ ] **Step 2: Run** `npx playwright test tests/e2e/indexes.spec.ts`. Expected: PASS (fix code, not tests).
- [ ] **Step 3: Run everything**: `npx vitest run`, `npx tsc --noEmit`, `npx next lint`, `npx next build`, `npx playwright test`. Expected: all pass; the build lists `/indexes`, `/indexes/[slug]` (14 paths) and `/api/indexes/card`.
- [ ] **Step 4: Look at it**: open `/indexes` and `/indexes/rv-shipments` with fixtures in day and night, at desktop and 390px; compare against the Paper boards and fix differences.
- [ ] **Step 5: Commit** `test: e2e checks for folk indexes`.

## Plan notes

- **Tools readouts.** The Paper board shows a live chip on each Tools row ("long end stretched", "Sahm 0.00"). The home page is static and client-rendered, so live chips mean server fetches on the home page or a new API route. Left out of this PR to keep the home page as fast as it is; an easy follow-up.
- **llms-full.txt** holds full posts only (Curve isn't in it either), so the index pages go in `llms.txt` and the sitemap only.
- **SEC User-Agent contact.** Before deploy, Angad picks: set `SEC_USER_AGENT` in Vercel with a contact he's happy to send the SEC, or keep the default without one.

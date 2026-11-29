# Curve blocks Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship `1tx.dev/curve`, a live, fully data-driven Treasury yield-curve tool with shareable signals.

**Architecture:** Pure TypeScript maths in `lib/curve/*` turns FRED series and the FOMC calendar into one typed `CurveSnapshot` for an as-of date and a compare date. A server page fetches the data (Next data cache, one-day revalidate, tag `curve`; a weekday cron revalidates the tag), builds the snapshot, and hands it to client components that draw SVG charts with framer-motion. Share PNGs come from a `next/og` route that rebuilds the same snapshot.

**Tech Stack:** Next.js 14 app router, React 18, TypeScript strict, framer-motion 12, plain CSS with a `curve-` prefix, vitest + Testing Library, Playwright, `next/og`.

**Spec:** `docs/superpowers/specs/2026-11-29-curve-blocks-design.md`. Prototype maths to port (and to check numbers against): `docs/curve-blocks/prototype/*.py`.

## Global Constraints

- All UI copy: sentence case, no all caps, no em dashes ("5 to 10"), short. Error line: "Something went wrong on my end. Try again in a minute."
- Numbers, tenors and data dates use Geist Mono (`geist/font/mono`) with `font-variant-numeric: tabular-nums`; everything else Instrument Sans (already global).
- Colours: ink token `--ink` (site); segment colours `--c-front #D9612A`, `--c-belly #2F8A63`, `--c-long #3B4FC4`. Day and night values for every surface and text token; AA contrast both tones.
- Page wrapped in `ToneShell` with shell class `"curve"`; CSS in `app/curve/curve.css`, every class prefixed `curve-`. Import `../writing/writing.css` in `app/curve/layout.tsx`.
- Buttons use the site `.btn`; segmented controls use `.segmented`/`.segment[aria-pressed]` from `app/writing/index.css`. Never pills for buttons.
- Motion: `GROW = { duration: 0.3, ease: [0.2,0,0,1] }`, `FADE = { duration: 0.2, ease: "easeOut" }` (reuse from `components/library/Sheet.tsx` by moving them to `lib/motion.ts`); chart draw-in 0.6s; `useReducedMotion()` sets durations to 0.
- Selected segment tab: ring `0 0 0 1.5px color-mix(var(--c-x) 50%, transparent)` plus glow `0 10px 28px color-mix(var(--c-x) 18%, transparent)`. Neutral selection: soft ink ring + lift shadow. Never a black outline.
- Query keys: `asof`, `vs`, `cut`, `preset`, `seg`, `fe` (2Y chart range). Never `weather` or `hour` (sky preview keys).
- FRED fetch: `fetch(url, { next: { revalidate: 86400, tags: ["curve"] } })` wrapped in `withTimeout` (`lib/timeout.ts`), parsed defensively ("." and blanks skipped).
- Semicolon-free, double quotes, one-line "why" comments. Conventional commits, lowercase. Run `npx tsc --noEmit` before each commit (build ignores type errors).
- Every displayed sentence comes from `lib/curve/copy.ts` templates; a template returns `null` when an input is missing and the UI hides that line.

## Review Focus

- **Stale or missing latest day** (FRED hasn't posted 10Y yet, or a series is a day behind): as-of must fall back to the latest date where DGS2, DGS5, DGS10, DGS30 all exist; per-series lookups use "latest on or before". Test in Task 3.
- **No future FOMC meeting published**: the next-meeting chip and chart marker hide. Test in Task 2 and Task 9.
- **`?asof` / `?vs` garbage, weekends, future dates, or compare after as-of**: clamp to valid data dates, fall back to defaults, never throw. Test in Task 5.
- **A compare curve outside the default axis** (1Y ago 1Y1Y at 3.26%): every chart's y-domain spans both curves. Test in Task 6.
- **Clipboard image API unavailable** (Safari permissions, Firefox): "Copy as image" falls back to download; never an unhandled rejection. Test in Task 13.

---

### Task 1: FRED and FOMC data access

**Files:**
- Create: `lib/curve/fred.ts`, `lib/curve/fomc.ts`, `lib/curve/types.ts`
- Create: `tests/fixtures/curve/fred/*.csv` (one per series, 2014-01-01 to 2026-11-25), `tests/fixtures/curve/fomccalendars.html`, `scripts/curve-fixtures.mjs` (downloads them)
- Test: `tests/unit/curve-fred.test.ts`, `tests/unit/curve-fomc.test.ts`

**Interfaces:**
- Produces:
  - `type SeriesId` = union of the 22 ids in the spec's Data section; `const SERIES: readonly SeriesId[]`
  - `type Series = ReadonlyMap<string, number>` (ISO date → value, ascending insertion)
  - `parseFredCsv(csv: string): Series`
  - `fetchSeries(id: SeriesId, fetcher?: typeof fetch): Promise<Series>` (cosd 2014-01-01, cache options per Global Constraints)
  - `fetchAll(fetcher?): Promise<Record<SeriesId, Series>>` (parallel, rejects if any core yield series fails)
  - `parseFomcCalendar(html: string): string[]` (ISO decision days, ascending; skips "notation vote" and "unscheduled"; handles "Apr/May 30-1")
  - `fetchFomcDays(fetcher?): Promise<string[]>` (returns `[]` on failure so the UI hides meeting lines)
  - `nextMeeting(today: string, days: string[]): string | null`

- [ ] **Step 1:** Write `scripts/curve-fixtures.mjs` to download every series CSV and the FOMC page into `tests/fixtures/curve/`; run it once (`node scripts/curve-fixtures.mjs`) and commit the files.
- [ ] **Step 2: Failing tests**
  - `parseFredCsv` skips `.` and empty values; `parseFredCsv(fixture DGS2).get("2026-02-27") === 3.38`, `.get("2026-11-25") === 4.61`.
  - `parseFomcCalendar(fixture)` includes `"2026-09-16"`, `"2026-12-09"`, `"2027-11-17"`, `"2024-05-01"` (Apr/May) and excludes the 2025 notation vote.
  - `nextMeeting("2026-11-25", days) === "2026-12-09"`; `nextMeeting(lastDay, days) === null`.
  - `fetchFomcDays` with a fetcher that rejects resolves to `[]`.
  - `fetchSeries` passes `next: { revalidate: 86400, tags: ["curve"] }` to the fetcher.
- [ ] **Step 3:** Run `npx vitest run tests/unit/curve-fred.test.ts tests/unit/curve-fomc.test.ts`; expect FAIL.
- [ ] **Step 4:** Implement the interfaces above.
- [ ] **Step 5:** Tests pass; add `lib/curve/**` to `vitest.config.ts` coverage include; `npx tsc --noEmit` clean.
- [ ] **Step 6:** Commit `feat: fetch fred series and the fomc calendar for the curve page`.

### Task 2: Curve maths

**Files:**
- Create: `lib/curve/math.ts`
- Test: `tests/unit/curve-math.test.ts`

**Interfaces:**
- Consumes: `Series` (Task 1)
- Produces:
  - `type Tenor = "1M"|"3M"|"6M"|"1Y"|"2Y"|"3Y"|"5Y"|"7Y"|"10Y"|"20Y"|"30Y"`; `TENOR_YEARS: Record<Tenor, number>`; `TENOR_SERIES: Record<Tenor, SeriesId>`
  - `asOf(series: Series, day: string): number | null` (latest on or before)
  - `forward(sa: number, a: number, sb: number, b: number): number` (percent in/out; `a === 0` returns `sb`)
  - `spotLinear(curve: Record<Tenor, number>, years: number): number`; `pchipSpot(curve): (years: number) => number`
  - `blockName(a: number, b: number): string` ("5Y5Y", "1M2M", "1Y" when a=0)
  - `blocks(curve, cuts: number[], smooth?: boolean): Block[]` with `Block = { name: string; from: number; to: number; rate: number; segment: "front"|"belly"|"long" }` (segment by end: ≤2 front, ≤10 belly, else long)
  - `percentileRank(values: number[], x: number): number` (0–100, share ≤ x)
  - `hysteresis(prev: Label, pct: number, hi: string, lo: string): Label` (spec thresholds 85/75 and 15/25)
  - `labelHistory(points: [string, number][], hi, lo): { label: string; changes: { day: string; from: string; to: string; value: number; pct: number }[] }`
  - `movesLabel(bp: number): string`; `moveClass(d2y: number, d30y: number): string`
  - `ols2(x1: number[], x2: number[], y: number[]): { b1: number; b2: number; share1: number; share2: number }`
- [ ] **Step 1: Failing tests** (values from live data, 2026-11-25 curve `{1M:4.27,3M:4.34,6M:4.44,1Y:4.56,2Y:4.61,3Y:4.64,5Y:4.65,7Y:4.74,10Y:4.85,20Y:5.28,30Y:5.24}`):
  - `blocks(curve,[1,2,5,10,30])` rates to 2dp: `4.56, 4.66, 4.68, 5.05, 5.44`; names `1Y,1Y1Y,2Y3Y,5Y5Y,10Y20Y`.
  - Cut at 7 adds `5Y2Y 4.97` and `7Y3Y 5.11`.
  - Yearly (1..30, smooth) max is `15Y1Y` at `5.95` (±0.01) and no adjacent pair differs by more than 30bp (no saw-teeth).
  - `forward(4.65,5,4.85,10)` ≈ `5.05`.
  - `movesLabel(81) === "~3 hikes"`, `movesLabel(-61) === "~2 cuts"`, `movesLabel(8) === "No change"`, `movesLabel(25) === "~1 hike"`.
  - `moveClass(42,6) === "Bear flattener"`, `(-19,-17) === "Parallel fall"`, `(-55,105) === "Steepening twist"`.
  - `hysteresis("Usual", 84, ...) === "Usual"`, `hysteresis("Stretched", 84, ...) === "Stretched"`, `hysteresis("Stretched", 74, ...) === "Usual"`.
- [ ] **Step 2:** Run, expect FAIL. **Step 3:** Implement (port `charts_live.py` `pchip`, `fwd`; `live.py` `hysteresis`). **Step 4:** Pass, tsc clean. **Step 5:** Commit `feat: add forward block and signal maths`.

### Task 3: Snapshot builder

**Files:**
- Create: `lib/curve/snapshot.ts`, `lib/curve/fed.ts`
- Test: `tests/unit/curve-snapshot.test.ts`, `tests/unit/curve-fed.test.ts`

**Interfaces:**
- Consumes: Tasks 1 and 2.
- Produces:
  - `fedMoves(upper: Series, meetings: string[], since: string): { day: string; bp: number }[]` (snap to decision day 0 to 3 days before)
  - `episodes(moves): { day: string; label: string }[]` ("First hike, Sep 2026", newest first)
  - `latestCurveDay(data): string` (latest day DGS2, DGS5, DGS10, DGS30 all exist)
  - `compareDay(data, asof: string, vs: Vs): string` with `type Vs = "1w"|"1m"|"3m"|"ytd"|"1y"|"5y"|{ date: string }`
  - `buildSnapshot(data: Record<SeriesId, Series>, meetings: string[], asof: string, vs: Vs): CurveSnapshot`
  - `CurveSnapshot` (in `types.ts`) holds plain JSON only: `asof, compare, vs, curve, curveThen, fed {upper,lower,mid}, signals {front,belly,long,bills: Signal}, expectations, fedPath, bills, longEnd, belly, move, steepener, stir, moves, episodes, nextMeeting, history {twoY, fedUpper, fedLower (daily since 2014), fly 12m, tp since 2024-07-01, billSpread 6m}` where `Signal = { value: number; pct: number; label: string; since: string | null; changes: {...}[] }`.
- [ ] **Step 1: Failing tests** against fixtures, `asof "2026-11-25"`, `vs "3m"`:
  - `compare === "2026-08-26"`; `latestCurveDay` with DGS10 truncated by one day returns the previous day.
  - `signals.front` value `73.5` ±0.1, pct `84` ±1, label `"Stretched"`, changes contain `{ day: "2026-09-01", to: "Stretched" }`.
  - `signals.long.label === "Stretched"`, pct ≥ 97; `signals.belly.value === -16` ±0.5, label `"Usual"`.
  - `signals.bills.value` `32` ±0.5 (DGS1MO − SOFR), pct `97` ±1.
  - `expectations.path` rates `4.27, 4.38, 4.54, 4.68, 4.66, 4.70` (±0.01); headline `"~3 hikes"`; year-ago year-2 vs Fed `-61` ±1.
  - `move.class === "Bear flattener"`; `move.spreads["2s10s"]` now `24` change `-23`.
  - `moves` contains `{ day: "2026-09-16", bp: 25 }` and `{ day: "2024-09-18", bp: -50 }`; `episodes[0].label === "First hike, Sep 2026"`.
  - `belly.pull` front share `67` ±2.
  - `stir` row `2022-05` surprise `140` ±2; rows within 12 months of asof have `surprise === null`.
  - `nextMeeting === "2026-12-09"`.
- [ ] **Step 2–4:** fail, implement (port `live.py`, `dynamic.py`, `expect.py`), pass. **Step 5:** Commit `feat: build the curve snapshot from fred data`.

### Task 4: Copy templates

**Files:** Create `lib/curve/copy.ts`; Test `tests/unit/curve-copy.test.ts`

**Interfaces:**
- Consumes: `CurveSnapshot`.
- Produces: `copy(s: CurveSnapshot): CurveCopy` where every field is `string | null`: `frontRead`, `bellyRead`, `longRead`, `billsRead`, `meetingChip`, `expectHeadline`, `expectSub` ("priced within a year"), `fedPricing` ("About 3 more 25bp hikes across the next 16 meetings."), `moveTitle` ("A bear flattener"), `moveRead`, `steepenerNow`, `blockChain` (e.g. `{ left: "5Y spot", right: "5Y5Y", result: "10Y spot" }` object), `compareCaption` ("vs 26 Aug 2026 · dashed lines show then"), `since` strings, `oneYearAgoRead`.
- [ ] **Step 1: Failing tests:** `frontRead === "The 2Y sits 74bp above the Fed's 3.88% midpoint, higher than 84% of days in the last 10 years. Stretched since 1 Sep."`; `meetingChip === "Hike priced for 9 Dec"` and `null` when `nextMeeting` is null; `longRead` ends "Stretched since 8 Dec 2025."; `bellyRead` for value −16 pct 52: "The 5Y yields 16bp less than the average of the 2Y and 10Y. That's the 52nd percentile of the last 10 years: usual."; no output string contains "—"; ordinal helper gives "1st 2nd 3rd 11th 22nd 52nd 84th".
- [ ] **Step 2–4:** fail, implement, pass. **Step 5:** Commit `feat: write curve copy from the numbers`.

### Task 5: Route, shell, query state and cron

**Files:**
- Create: `app/curve/layout.tsx`, `app/curve/page.tsx`, `app/curve/curve.css`, `lib/curve/query.ts`, `lib/curve/load.ts`, `app/api/cron/curve/route.ts`, `lib/motion.ts`
- Modify: `components/ToneShell.tsx:10` (add `"curve"`), `components/library/Sheet.tsx:12-13` (import GROW/FADE from `lib/motion.ts`), `vercel.json` (cron `/api/cron/curve` at `0 13 * * 1-5`), `lib/writing/feeds.ts` (sitemap entry `/curve`, llms "## Curve" section), `tests/unit/writing-feeds.test.ts` (counts), `.env.local.example` (none new; cron reuses `CRON_SECRET`)
- Test: `tests/unit/curve-query.test.ts`, `tests/unit/curve-cron-route.test.ts`

**Interfaces:**
- Produces:
  - `parseQuery(params: Record<string, string | string[] | undefined>, latest: string): { asof: string; vs: Vs; preset: "classic"|"tenor"|"yearly"|"custom"; cuts: number[]; seg: "front"|"belly"|"long"; fe: "3m"|"ytd"|"2y"|"10y"|{from: string; to: string} }`
  - `toQuery(state): string` (omits defaults: vs 3m, preset classic, seg front, fe ytd)
  - `loadSnapshot(params): Promise<{ snapshot: CurveSnapshot; copy: CurveCopy } | { error: true }>` (fetchAll + fetchFomcDays + buildSnapshot)
  - Page: server component, `pageMetadata("/curve", "Curve blocks", "A live read of the US Treasury yield curve: what the market is pricing, how unusual it is, and what changed.")`, renders `<ToneShell className="curve"><CurveView snapshot copy query /></ToneShell>` (CurveView stub this task), or the one-line error.
  - Cron GET: `authorized()` exactly like `app/api/cron/indexnow/route.ts`, then `revalidateTag("curve")`, returns `{ ok: true }`.
- [ ] **Step 1: Failing tests:** `parseQuery({}, "2026-11-25")` → defaults; `asof=2026-11-29` (weekend/future) → `"2026-11-25"`; `asof=banana` → latest; `vs=2026-12-01` (after asof) → `"3m"`; `cut=7,0,40,7` → `[7]` (valid 1/12..29, deduped); `toQuery(parseQuery({},…)) === ""`. Cron: 401 missing, wrong same-length, empty secret; 200 calls `revalidateTag("curve")` (mock `next/cache`).
- [ ] **Step 2–4:** fail, implement, pass. Visit `http://localhost:3000/curve` in dev: sky, top bar, footer render with the stub. **Step 5:** Commit `feat: add the curve route, query state and daily refresh`.

### Task 6: Chart primitives

**Files:**
- Create: `components/curve/charts/scale.ts`, `components/curve/charts/Axis.tsx`, `components/curve/charts/LinePath.tsx` (animated draw), `components/curve/charts/Band.tsx`, `components/curve/charts/Marker.tsx`, `components/curve/charts/Bars.tsx`, `components/curve/charts/Tooltip.tsx`, `components/curve/Num.tsx` (count-up number, mono)
- Test: `tests/unit/curve-charts.test.tsx`

**Interfaces:**
- Produces:
  - `linear(domain:[number,number], range:[number,number])`, `sqrtYears(maxYears:number, range)` (x for maturities), `niceDomain(values: number[], step: number): [number, number]` (covers all values with padding)
  - `<LinePath d points dashed? color draw? />` draws with `pathLength` 0→1 over 0.6s unless reduced motion
  - `<Bars>` rise from baseline with 0.03s stagger; `<Num value format />` counts up over 0.6s
  - `<Tooltip>` absolutely positioned, ink background, follows the hovered element
- [ ] **Step 1: Failing tests:** `niceDomain([3.26, 5.44], 0.4)` → `[3.2, 5.6]`; `sqrtYears(30,[0,800])(7.5) === 400`; `<Num value={5.05} format="pct" />` renders "5.05%" when reduced motion; LinePath renders `stroke-dasharray` when dashed.
- [ ] **Step 2–4:** fail, implement, pass. **Step 5:** Commit `feat: add animated chart primitives for the curve page`.

### Task 7: Header, blocks card and any forward

**Files:**
- Create: `components/curve/CurveView.tsx` (client root, owns query state via `history.replaceState`, mirrors `components/writing/CategoryFilter.tsx`), `components/curve/Header.tsx`, `components/curve/DatePicker.tsx`, `components/curve/BlocksCard.tsx`, `components/curve/BlockDetail.tsx`, `components/curve/CutsRow.tsx`, `components/curve/AddCut.tsx`, `components/curve/AnyForward.tsx`
- Test: `tests/unit/curve-blocks-card.test.tsx`, `tests/unit/curve-header.test.tsx`

**Interfaces:**
- Consumes: `CurveSnapshot`, `CurveCopy`, `blocks()`, `forward()`, chart primitives, `parseQuery`/`toQuery`.
- Changing `asof` or `vs` navigates (`router.push` with new query) so the server rebuilds the snapshot; cuts, preset and selection are client-only and update the URL with `replaceState`.
- [ ] **Step 1: Failing tests:** blocks chart renders five blocks with labels `1Y … 10Y20Y`; clicking `5Y5Y` shows detail "5.05%", "Years 5 to 10", chain "4.65%" + "5.05%" = "4.85%"; "+ Add a cut" opens the picker, choosing 7Y previews "5Y2Y 4.97%" and "7Y3Y 5.11%", Add shows six blocks and a `7Y` chip whose × removes it; preset Yearly renders 30 blocks; AnyForward default 2Y/3Y shows "2Y3Y" "4.68%"; date picker greys weekends, 26 Nov and days after `latest`; timeframe chip 1Y updates the URL to `vs=1y`.
- [ ] **Step 2–4:** fail, implement to the Paper boards "v2 / front end open" and "v2 / blocks states", pass. **Step 5:** Commit `feat: add the blocks chart, cuts and any forward`.

### Task 8: Segment switcher and signal strips

**Files:** Create `components/curve/SegmentSwitcher.tsx`, `components/curve/SignalStrip.tsx`, `components/curve/Section.tsx` (AnimatePresence swap with GROW); Test `tests/unit/curve-segments.test.tsx`

- [ ] **Step 1: Failing tests:** three tabs with values "+74bp", "−16bp", "0.89%" and labels Stretched/Usual/Stretched; the selected tab has `aria-pressed="true"` and class `curve-tab--front`; clicking Belly sets `seg=belly` and shows the belly signal strip read; meter marker `left` style equals the pct; strip shows alert row "1 Sep" "Became stretched at +77bp, 85th percentile" and the rule line.
- [ ] **Step 2–4:** fail, implement, pass. **Step 5:** Commit `feat: add the segment switcher and signal strips`.

### Task 9: Front end section

**Files:** Create `components/curve/front/Expectations.tsx`, `components/curve/front/TwoYearVsFed.tsx`, `components/curve/front/CustomRange.tsx`, `components/curve/front/BillsVsSofr.tsx`, `components/curve/front/Stir.tsx`; Test `tests/unit/curve-front.test.tsx`

- [ ] **Step 1: Failing tests:** Expectations headline "~3 hikes", chip "Hike priced for 9 Dec", chip absent when `nextMeeting` null, table rows "1 year ago −61bp ~2 cuts" / "26 Aug +74bp ~3 hikes" / "Now +79bp ~3 hikes"; 2Y chart annotations "27 Feb · 2Y low 3.38%" and "16 Sep · Fed +25bp" for range YTD; Custom opens the range popover whose pills equal `snapshot.episodes` labels; bills ladder rows 1-month +32 97th, 3-month +39 91st, 6-month +49 88th, 1-year +61 88th; STIR chart has one bar per month and "last 12 months not known yet".
- [ ] **Step 2–4:** fail, implement, pass. **Step 5:** Commit `feat: add the front end section`.

### Task 10: Belly and long end sections

**Files:** Create `components/curve/belly/RichCheap.tsx`, `components/curve/long/InsideTenYear.tsx`, `components/curve/long/SteepenerWatch.tsx`; Test `tests/unit/curve-belly-long.test.tsx`

- [ ] **Step 1: Failing tests:** belly formula "2 × 4.65 − 4.61 − 4.85 = −0.16"; pull bar "67%" / "33%"; long split "2.73%" + "2.12%" = "4.85%", term premium "0.89%"; steepener now row "+25 +49 +6" "No warning · bear flattener", fixed 2024 row "−100 −59 +102" "Warning · steepening twist".
- [ ] **Step 2–4:** fail, implement, pass. **Step 5:** Commit `feat: add the belly and long end sections`.

### Task 11: Curve move card, compare views and footer

**Files:** Create `components/curve/CurveMove.tsx`, `components/curve/Timeframes.tsx` (six mini curves, built from one extra snapshot call per timeframe on the server in `loadSnapshot`), `components/curve/MethodFooter.tsx`; Modify `lib/curve/load.ts` (add `timeframes`); Test `tests/unit/curve-move.test.tsx`

- [ ] **Step 1: Failing tests:** move title "A bear flattener"; spreads rows 2s10s "+24" "−23", 3m30s "+90" "−43"; current tile "Bear flattener" has `aria-current="true"`; Timeframes shows 1W "Parallel fall" "−19 −22 −17" and 5Y "+397 +321 +328"; tapping 1Y sets `vs=1y`.
- [ ] **Step 2–4:** fail, implement, pass. **Step 5:** Commit `feat: add the curve move card and timeframe comparison`.

### Task 12: Sharing

**Files:** Create `app/api/curve/card/route.tsx` (`ImageResponse` 1200×675, nodejs runtime), `components/curve/ShareCard.tsx` (menu: Copy as image, Download PNG, Copy link), `assets/fonts/GeistMono-Medium.ttf` (copied from `node_modules/geist/dist/fonts/geist-mono/`); Modify `next.config.mjs` `outputFileTracingIncludes` for the route; Test `tests/unit/curve-share.test.tsx`, `tests/unit/curve-card-route.test.ts`

**Interfaces:** `GET /api/curve/card?id=front|belly|long|bills|expect|move|steepener|blocks&asof=…&vs=…` → PNG; unknown id → 404; cache `public, s-maxage=86400, stale-while-revalidate=86400`.
- [ ] **Step 1: Failing tests:** route returns `image/png` for `id=long` and 404 for `id=nope`; Copy link writes `https://1tx.dev/curve?seg=long#long-signal` style URLs; Copy as image calls `navigator.clipboard.write` with a `ClipboardItem`; when `ClipboardItem` is undefined it falls back to a download and shows no error; the toast reads "Image copied" / "Link copied".
- [ ] **Step 2–4:** fail, implement (card layout matches Paper "Share PNG / long end signal"), pass. **Step 5:** Commit `feat: share curve signals as images and links`.

### Task 13: Responsive, night, end to end

**Files:** Modify `app/curve/curve.css`; Create `tests/e2e/curve.spec.ts`; Modify `tests/e2e/contrast.spec.ts` (add `/curve`)

- [ ] **Step 1: Failing e2e:** `/curve?weather=clear&hour=12` shows "Curve blocks", five blocks, three tabs; clicking Long end shows "Long end signal"; `?vs=1y` shows "vs 25 Nov 2025"; at 390px wide no horizontal scroll and the blocks chart scrolls inside its card; night (`hour=22`) passes the contrast check.
- [ ] **Step 2:** Run `npm run test:e2e -- curve.spec.ts`; expect FAIL. **Step 3:** Implement phone layout (cards stack, charts keep aspect, side panels move below) and night tokens. **Step 4:** Pass; `npm test` and `npx tsc --noEmit` clean. **Step 5:** Commit `feat: make the curve page work on phones and at night`.

# Post signup box Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The approved starter kit signup box at the end of every post, posting to the existing kit flow.

**Architecture:** `KitGate` gains optional copy props; the post page renders it inside the sheet when the post has no download form. Gate styles move to a shared stylesheet so the post page can use them.

**Tech Stack:** Next.js 14, React 18, Vitest + Testing Library, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-12-post-signup-box-design.md`

## Global Constraints

- Copy, exactly: heading "Get AI to do real work for you"; text "My free starter kit shows you how in five short steps, with no code. I'll email you the link."; button "Send me the kit"; note "You'll also get my occasional posts. One click to unsubscribe, any time."
- Request body unchanged: `{ kind: "kit", kit: "starter-kit", email, consent: true, company_url }` to `/api/subscribe`.
- /kit's copy and behaviour unchanged.
- No em dashes, all caps, mono or small labels above headings in site copy.

## Review Focus

- A post with an available download: only the download form shows (e2e on `claude-code-notes`).
- Keyboard only: Tab reaches the email field then the button; Enter submits (e2e).
- Phone width: input and button stack, nothing overflows the sheet (e2e at 375px).
- Night tone: the box's text passes contrast on the night sheet (e2e).
- The sent state on a post: focus moves to "It's on its way." (unit, shared with /kit).

---

### Task 1: KitGate copy props

**Files:** Modify `components/kit/KitGate.tsx`; Test `tests/unit/kit-gate.test.tsx`

**Interfaces:** Produces `KitGate(props?: { title?: string; intro?: string; note?: string })`; defaults are today's /kit copy.

- [ ] Test `uses the copy it is given and posts the same kit payload`: render with the post copy; heading, text and note match the Global Constraints copy; old /kit copy absent; submit posts the same body as today.
- [ ] Run `npx vitest run tests/unit/kit-gate.test.tsx`: new test FAILS, others pass.
- [ ] Add the props.
- [ ] Run again: all PASS.

### Task 2: The box on the post page

**Files:** Create `components/writing/PostSignup.tsx`, `app/kit/gate.css`; Modify `app/kit/kit.css`, `app/kit/layout.tsx`, `app/writing/[slug]/page.tsx`; Test `tests/e2e/writing.spec.ts`

**Interfaces:** Consumes Task 1's `KitGate`. Produces `PostSignup()` (no props) rendering `KitGate` with the post copy.

- [ ] E2E `Post signup` tests: box is the last thing in the sheet on `/writing/are-prediction-markets-accurate`; submit posts the kit body and shows "It's on its way."; keyboard Tab and Enter path; absent on `claude-code-notes` (download form instead); at 375px the button is full width under the input and nothing is wider than the sheet; night contrast of the box text at least 4.5.
- [ ] Run `npx playwright test tests/e2e/writing.spec.ts -g "Post signup"`: FAIL.
- [ ] Move `.kit-gate*`, `.kit-sent*` rules, their keyframes and the 640px gate rules to `app/kit/gate.css`; define `--hl-fallback` for `.writing` day and night; import it in the kit layout and post page; render `PostSignup` after `.post-body` when there's no download.
- [ ] Run the e2e group, `tests/e2e/kit.spec.ts` and `tests/e2e/contrast.spec.ts`: PASS.
- [ ] Run `npm test`, `npx tsc --noEmit`, `npm run build`: PASS.
- [ ] Commit spec, plan, code and tests.

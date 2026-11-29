import { expect, test, type Page } from "@playwright/test"

// The e2e server reads the saved FRED and FOMC files (CURVE_FIXTURE_DIR), which run to 25 Nov 2026.
const DAY = "/curve?weather=clear&hour=12"
const NIGHT = "/curve?weather=clear&hour=22"

type Box = { x: number; y: number; width: number; height: number }

/** Every error the page logs or throws, so a test can say there were none. */
function collectErrors(page: Page): string[] {
  const errors: string[] = []
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text())
  })
  page.on("pageerror", (error) => errors.push(error.message))
  return errors
}

async function open(page: Page, path = DAY) {
  await page.goto(path)
  await expect(page.locator(".curve")).toHaveAttribute("data-tone", /day|night/)
  await expect(page.locator("[data-block]").first()).toBeVisible()
}

/** The page never scrolls sideways: nothing is wider than the window. */
async function expectNoSideScroll(page: Page, label: string) {
  const { scroll, view } = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, view: window.innerWidth }))
  expect(scroll, `${label} page width`).toBeLessThanOrEqual(view)
}

/** Each card, strip and tab sits inside the window. */
async function expectCardsInside(page: Page, width: number) {
  const outside = await page.evaluate((w) => {
    const els = [...document.querySelectorAll<HTMLElement>(".curve-main .curve-card, .curve-main .curve-strip, .curve-main .curve-tab, .curve-header")]
    return els
      .map((el) => ({ name: el.className.split(" ").slice(0, 2).join("."), r: el.getBoundingClientRect() }))
      .filter(({ r }) => r.width > 0 && (r.left < -0.5 || r.right > w + 0.5))
      .map(({ name, r }) => `${name} ${Math.round(r.left)} to ${Math.round(r.right)}`)
  }, width)
  expect(outside, `cards at ${width}`).toEqual([])
}

const inside = (inner: Box, width: number) => inner.x >= -0.5 && inner.x + inner.width <= width + 0.5

test.describe("Curve blocks", () => {
  test("shows the title, five blocks and three segment tabs, and Long end opens its signal", async ({ page }) => {
    await open(page)
    await expect(page.getByRole("heading", { level: 1, name: "Curve blocks" })).toBeVisible()
    await expect(page.locator("[data-block]")).toHaveCount(5)
    const tabs = page.getByRole("group", { name: "Segment" }).getByRole("button")
    await expect(tabs).toHaveCount(3)
    await tabs.filter({ hasText: "Long end" }).click()
    await expect(page.getByRole("heading", { name: "Long end signal" })).toBeVisible()
    await expect(page).toHaveURL(/seg=long/)
  })

  test("a one year compare reads against 25 Nov 2025", async ({ page }) => {
    await open(page, `${DAY}&vs=1y`)
    await expect(page.locator(".curve-caption")).toContainText("vs 25 Nov 2025")
  })

  test("a garbage query falls back to the default page without an error", async ({ page }) => {
    const errors = collectErrors(page)
    await open(page, `${DAY}&asof=banana&vs=zzz`)
    await expect(page.getByText("Something went wrong on my end.")).toHaveCount(0)
    await expect(page.locator(".curve-asof")).toContainText("25 Nov 2026")
    await expect(page.getByRole("group", { name: "Compare with" }).getByRole("button", { name: "3M" })).toHaveAttribute("aria-pressed", "true")
    expect(errors).toEqual([])
  })

  test("loads with no console errors, day and night", async ({ page }) => {
    const errors = collectErrors(page)
    for (const path of [DAY, NIGHT]) {
      await open(page, path)
      await page.waitForTimeout(1500)
    }
    expect(errors).toEqual([])
  })

  test("the share menu opens and Escape closes it", async ({ page }) => {
    await open(page)
    const share = page.locator("#blocks").getByRole("button", { name: "Share" })
    await share.click()
    await expect(page.getByRole("menu")).toBeVisible()
    await expect(page.getByRole("menuitem", { name: "Copy as image" })).toBeFocused()
    await page.keyboard.press("Escape")
    await expect(page.getByRole("menu")).toHaveCount(0)
    await expect(share).toBeFocused()
  })

  test("without image copy, Copy as image downloads the PNG or says it is not available, with no error", async ({ page }) => {
    await page.addInitScript(() => {
      delete (window as { ClipboardItem?: unknown }).ClipboardItem
    })
    const errors = collectErrors(page)
    await open(page)
    expect(await page.evaluate(() => "ClipboardItem" in window)).toBe(false)
    await page.locator("#blocks").getByRole("button", { name: "Share" }).click()
    const download = page.waitForEvent("download", { timeout: 30000 }).then((d) => `download ${d.suggestedFilename()}`)
    const toast = page
      .locator("#blocks .curve-share-toast")
      .filter({ hasText: /Downloaded|Image not available/ })
      .waitFor({ timeout: 30000 })
      .then(() => "toast")
    await page.getByRole("menuitem", { name: "Copy as image" }).click()
    const outcome = await Promise.race([download, toast])
    expect(outcome).toMatch(/^download .+\.png$|^toast$/)
    await expect(page.locator("#blocks .curve-share-toast")).toHaveText(/Downloaded|Image not available/)
    expect(errors).toEqual([])
  })
})

test.describe("Curve blocks on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test("cards stack inside the window and the blocks chart scrolls inside its card", async ({ page }) => {
    await open(page)
    await expectNoSideScroll(page, "390")
    await expectCardsInside(page, 390)
    const chart = page.locator(".curve-chart")
    await expect(chart).toHaveCSS("overflow-x", "auto")
    const { scroll, client } = await chart.evaluate((el) => ({ scroll: el.scrollWidth, client: el.clientWidth }))
    expect(scroll).toBeGreaterThan(client)
    // Scrolling the chart moves the chart, not the page
    await chart.evaluate((el) => el.scrollTo({ left: 200 }))
    expect(await chart.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0)
    expect(await page.evaluate(() => window.scrollX)).toBe(0)
  })

  test("a block's tooltip shows in full inside the scrolling chart", async ({ page }) => {
    await open(page)
    const chart = page.locator(".curve-chart")
    await chart.scrollIntoViewIfNeeded()
    await page.waitForTimeout(1200) // let the blocks rise
    for (const name of await page.locator("[data-block]").evaluateAll((els) => els.map((el) => el.getAttribute("data-block")!))) {
      // Just under the block's top edge, where the tooltip is anchored
      const fill = page.locator(`[data-block="${name}"] .curve-block-fill`)
      await fill.scrollIntoViewIfNeeded()
      const box = (await fill.boundingBox())!
      await fill.hover({ force: true, position: { x: Math.min(box.width / 2, 40), y: 6 } })
      const tip = page.locator(".curve-chart .curve-tooltip")
      await expect(tip).toBeVisible()
      const [t, c] = [(await tip.boundingBox())!, (await chart.boundingBox())!]
      expect(t.y, `${name} tooltip top`).toBeGreaterThanOrEqual(c.y - 0.5)
      expect(t.y + t.height, `${name} tooltip bottom`).toBeLessThanOrEqual(c.y + c.height + 0.5)
      await page.mouse.move(5, 5)
    }
  })

  test("charts keep their text at 11px or more; all but the blocks chart fit the width and stand at least 200px tall", async ({ page }) => {
    await open(page)
    for (const seg of ["Front end", "Belly", "Long end"]) {
      await page.getByRole("group", { name: "Segment" }).getByRole("button").filter({ hasText: seg }).click()
      await expect(page.getByRole("heading", { name: `${seg} signal` })).toBeVisible()
      await page.waitForTimeout(400)
      const charts = await page.evaluate(() =>
        [...document.querySelectorAll<SVGSVGElement>(".curve-main svg.curve-chart-svg")].map((svg) => {
          const r = svg.getBoundingClientRect()
          const scale = r.width / svg.viewBox.baseVal.width
          const shown = [...svg.querySelectorAll("text")].filter((t) => getComputedStyle(t).display !== "none")
          const sizes = shown.map((t) => parseFloat(getComputedStyle(t).fontSize) * scale)
          const scroller = svg.parentElement!
          return {
            name: String(svg.getAttribute("class")).replace("curve-chart-svg", "").trim() || "blocks",
            blocks: svg.closest("#blocks") !== null,
            left: r.left,
            right: r.right,
            height: r.height,
            scrolls: scroller.scrollWidth > scroller.clientWidth + 1,
            smallest: sizes.length ? Math.min(...sizes) : 99,
          }
        }),
      )
      expect(charts.filter((c) => !c.blocks).length, seg).toBeGreaterThan(0)
      for (const c of charts) {
        expect(c.smallest, `${seg} ${c.name} text px`).toBeGreaterThanOrEqual(10.95)
        if (c.blocks) continue // it scrolls sideways inside its card
        expect(c.left, `${seg} ${c.name} left`).toBeGreaterThanOrEqual(0)
        expect(c.right, `${seg} ${c.name} right`).toBeLessThanOrEqual(390)
        expect(c.height, `${seg} ${c.name} height`).toBeGreaterThanOrEqual(199)
        expect(c.scrolls, `${seg} ${c.name} scrolls`).toBe(false)
      }
    }
  })

  test("fitted charts already stand at their phone height before the page hydrates, so nothing shifts", async ({ browser, page }, info) => {
    const heights = (p: Page) =>
      p.evaluate(() =>
        [...document.querySelectorAll<SVGSVGElement>(".curve-main svg.curve-chart-svg")]
          .filter((svg) => svg.closest("#blocks") === null)
          .map((svg) => ({ name: String(svg.getAttribute("class")), height: svg.getBoundingClientRect().height })),
      )
    const raw = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 }, baseURL: info.project.use.baseURL })
    const before = await raw.newPage()
    await before.goto(DAY)
    const served = await heights(before)
    await raw.close()
    await open(page)
    await page.waitForTimeout(400)
    const drawn = await heights(page)
    expect(served.length).toBeGreaterThan(0)
    expect(served.map((c) => c.name)).toEqual(drawn.map((c) => c.name))
    served.forEach((c, i) => {
      expect(c.height, `${c.name} served height`).toBeGreaterThanOrEqual(199)
      expect(Math.abs(c.height - drawn[i].height), `${c.name} shift`).toBeLessThanOrEqual(1)
    })
  })

  test("the chosen block's detail sits below the chart", async ({ page }) => {
    await open(page)
    await page.locator("[data-block]").nth(2).click({ force: true })
    const side = page.locator("#blocks .curve-side")
    await expect(side).toBeVisible()
    const [s, c] = [(await side.boundingBox())!, (await page.locator(".curve-chart").boundingBox())!]
    expect(s.y).toBeGreaterThanOrEqual(c.y + c.height - 0.5)
    expect(inside(s, 390)).toBe(true)
  })

  test("segment tabs stack and stay at least 44px tall", async ({ page }) => {
    await open(page)
    const boxes = await page.locator(".curve-tab").evaluateAll((els) => els.map((el) => el.getBoundingClientRect().toJSON() as DOMRect))
    expect(boxes).toHaveLength(3)
    for (const b of boxes) expect(b.height).toBeGreaterThanOrEqual(44)
    expect(boxes[1].top).toBeGreaterThanOrEqual(boxes[0].bottom)
  })

  test("header chips and pickers wrap inside the window", async ({ page }) => {
    await open(page)
    for (const sel of [".curve-asof", ".curve-dates .curve-segmented", ".curve-cuts .curve-segmented", ".curve-addcut-toggle"]) {
      const box = (await page.locator(sel).first().boundingBox())!
      expect(inside(box, 390), sel).toBe(true)
    }
  })

  test("every popover fits inside 390px", async ({ page }) => {
    await open(page)
    const popovers: [string, () => Promise<void>, string][] = [
      ["date picker", () => page.locator(".curve-asof").click(), "#curve-asof-picker"],
      ["add cut", () => page.getByRole("button", { name: "+ Add a cut" }).click(), '[role="dialog"][aria-label="Add a cut"]'],
      ["custom range", () => page.getByRole("button", { name: "Custom range" }).click(), '[role="dialog"][aria-label="Custom range"]'],
      ["share menu", () => page.locator("#blocks").getByRole("button", { name: "Share" }).click(), '[role="menu"]'],
    ]
    for (const [name, show, sel] of popovers) {
      await show()
      const pop = page.locator(sel)
      await expect(pop, name).toBeVisible()
      await page.waitForTimeout(400) // let it ease open
      expect(inside((await pop.boundingBox())!, 390), name).toBe(true)
      await expectNoSideScroll(page, name)
      await page.keyboard.press("Escape")
      await expect(pop, name).toHaveCount(0)
    }
  })

  test("night has no sideways scroll either", async ({ page }) => {
    await open(page, NIGHT)
    await expect(page.locator(".curve")).toHaveAttribute("data-tone", "night")
    await expectNoSideScroll(page, "390 night")
    await expectCardsInside(page, 390)
  })
})

test.describe("Curve blocks at midsize widths", () => {
  for (const width of [1024, 960, 800, 768]) {
    test(`fits at ${width}px with each segment open`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      await open(page)
      for (const seg of ["Front end", "Belly", "Long end"]) {
        await page.getByRole("group", { name: "Segment" }).getByRole("button").filter({ hasText: seg }).click()
        await expect(page.getByRole("heading", { name: `${seg} signal` })).toBeVisible()
        await expectNoSideScroll(page, `${width} ${seg}`)
        await expectCardsInside(page, width)
      }
    })
  }

  test("below 960px the signal strip stacks its columns", async ({ page }) => {
    await page.setViewportSize({ width: 800, height: 900 })
    await open(page)
    const strip = page.locator(".curve-strip")
    await expect(strip).toHaveCSS("flex-direction", "column")
    const [m, s] = [(await strip.locator(".curve-strip-main").boundingBox())!, (await strip.locator(".curve-strip-side").boundingBox())!]
    expect(s.y).toBeGreaterThanOrEqual(m.y + m.height - 0.5)
  })
})

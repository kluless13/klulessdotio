import { expect, test, type Page } from "@playwright/test"

// The e2e server reads the saved FRED and SEC files (INDEXES_FIXTURE_DIR=tests/fixtures/indexes).

/** Every error the page logs or throws, so a test can say there were none. */
function collectErrors(page: Page): string[] {
  const errors: string[] = []
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text())
  })
  page.on("pageerror", (error) => errors.push(error.message))
  return errors
}

const sideList = (page: Page) => page.getByRole("navigation", { name: "Folk indexes" })

test.describe("Folk indexes", () => {
  test("the intro starts with the Sahm rule and the scoreboard, and the side list opens an index", async ({ page }) => {
    const errors = collectErrors(page)
    await page.goto("/indexes")
    await expect(page.getByRole("heading", { level: 1, name: "Folk indexes" })).toBeVisible()
    await expect(page.getByText("Start with the real one")).toBeVisible()
    await expect(page.getByRole("heading", { name: "The scoreboard" })).toBeVisible()
    await expect(page.locator(".ix-score tbody tr")).toHaveCount(7)
    await sideList(page).getByRole("link", { name: /RV shipments/ }).click()
    await expect(page).toHaveURL(/\/indexes\/rv-shipments$/)
    await expect(page.locator(".ix-head-value")).toHaveText("−59%")
    await expect(sideList(page).getByRole("link", { name: /RV shipments/ })).toHaveAttribute("aria-current", "page")
    expect(errors).toEqual([])
  })

  test("the timeframe lives in the url and Back undoes it", async ({ page }) => {
    const errors = collectErrors(page)
    await page.goto("/indexes/rv-shipments")
    const chips = page.getByRole("group", { name: "Timeframe" })
    await chips.getByRole("button", { name: "10Y" }).click()
    await expect(page).toHaveURL(/\?range=10y$/)
    await expect(chips.getByRole("button", { name: "10Y" })).toHaveAttribute("aria-pressed", "true")
    await page.goBack()
    await expect(page).toHaveURL(/\/indexes\/rv-shipments$/)
    await expect(chips.getByRole("button", { name: "10Y" })).toHaveAttribute("aria-pressed", "false")
    expect(errors).toEqual([])
  })

  test("a custom range under a year shows the error and keeps the chart", async ({ page }) => {
    await page.goto("/indexes/rv-shipments")
    await page.getByRole("button", { name: "Custom" }).click()
    const dialog = page.getByRole("dialog", { name: "Custom timeframe" })
    await dialog.getByLabel("From").fill("2020-01")
    await dialog.getByLabel("To").fill("2020-06")
    await dialog.getByRole("button", { name: "Show" }).click()
    await expect(dialog.getByRole("alert")).toContainText("Pick two months at least a year apart")
    await expect(page).toHaveURL(/\/indexes\/rv-shipments$/)
    await expect(page.locator(".ix-chart svg path.ix-line").first()).toBeVisible()
  })

  test("the hemline has no series, so it shows the record", async ({ page }) => {
    const errors = collectErrors(page)
    await page.goto("/indexes/hemline")
    await expect(page.getByText("No data series exists, so here's the record.")).toBeVisible()
    await expect(page.locator(".ix-event")).toHaveCount(4)
    expect(errors).toEqual([])
  })

  test("the Big Mac index isn't here", async ({ page }) => {
    const response = await page.goto("/indexes/big-mac")
    expect(response?.status()).toBe(404)
  })

  test("on a phone the side list is one swipeable row", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto("/indexes/rv-shipments")
    const rows = sideList(page).locator(".ix-row")
    const tops = await rows.evaluateAll((els) => els.slice(0, 4).map((el) => Math.round(el.getBoundingClientRect().top)))
    expect(new Set(tops).size).toBe(1)
    const { scroll, view } = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, view: window.innerWidth }))
    expect(scroll).toBeLessThanOrEqual(view)
  })

  // The selected ring used to replace the focus ring, so focus reaching the current index or chip showed no change.
  test("keyboard focus shows on the current index and the selected chip", async ({ page }) => {
    await page.goto("/indexes/rv-shipments")
    const focusLook = (selector: string) =>
      page.locator(selector).first().evaluate((el: HTMLElement) => {
        const look = () => `${getComputedStyle(el).outlineStyle} ${getComputedStyle(el).outlineWidth}`
        el.blur()
        const before = look()
        el.focus({ focusVisible: true } as FocusOptions)
        return { before, after: look(), visible: el.matches(":focus-visible") }
      })
    for (const selector of ['.ix-list a[aria-current="page"]', '.ix-chip[aria-pressed="true"]']) {
      const { before, after, visible } = await focusLook(selector)
      expect(visible).toBe(true)
      expect(after).not.toBe(before)
      expect(after).not.toMatch(/^none/)
    }
  })

  test("the Super Bowl dots fit inside their card on a 1024px screen", async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 800 })
    await page.goto("/indexes/super-bowl")
    const fit = await page.locator(".ix-bowl-dots").evaluate((el) => {
      const card = el.closest(".ix-card")!.getBoundingClientRect()
      const last = el.lastElementChild!.getBoundingClientRect()
      return { lastRight: last.right, cardRight: card.right }
    })
    expect(fit.lastRight).toBeLessThanOrEqual(fit.cardRight)
  })

  test("the home page links both tools", async ({ page }) => {
    await page.goto("/?weather=partly&hour=12")
    const tools = page.locator("section", { has: page.getByRole("heading", { name: "Tools" }) })
    await expect(tools.getByRole("link", { name: "Curve blocks", exact: true })).toHaveAttribute("href", "/curve")
    await expect(tools.getByRole("link", { name: "Folk indexes", exact: true })).toHaveAttribute("href", "/indexes")
  })
})

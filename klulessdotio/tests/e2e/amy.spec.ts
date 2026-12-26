import { expect, test } from "@playwright/test"

test.describe("Amy Demure concept", () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      if (!sessionStorage.getItem("amy-e2e")) {
        localStorage.clear()
        sessionStorage.setItem("amy-e2e", "1")
      }
    })
  })

  test("stays out of search", async ({ page }) => {
    const response = await page.goto("/amy")
    expect(response?.headers()["x-robots-tag"]).toBe("noindex, nofollow")
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/)
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Personal astrology readings")
  })

  test("is left out of the sitemap and llms.txt", async ({ request }) => {
    const sitemap = await (await request.get("/sitemap.xml")).text()
    expect(sitemap).not.toContain("/amy")
    const llms = await request.get("/llms.txt")
    if (llms.ok()) expect(await llms.text()).not.toContain("/amy")
  })

  test("a long bag scrolls its list and keeps Checkout on screen", async ({ page }) => {
    const keys = ["birth-chart", "love", "questions", "tarot", "2027"].map((id) => `reading:${id}`)
    const guides = ["aries", "taurus", "gemini", "cancer", "leo", "virgo"].map((id) => `guide:${id}`)
    await page.setViewportSize({ width: 1280, height: 640 })
    await page.goto("/amy/guides")
    await page.evaluate((items) => localStorage.setItem("amy-cart-v1", JSON.stringify(items)), [...keys, ...guides])
    await page.reload()

    await page.getByRole("button", { name: "Bag, 11 items" }).click()
    const dialog = page.getByRole("dialog", { name: "Your bag" })
    const checkout = dialog.getByRole("link", { name: /Checkout/ })
    await expect(checkout).toBeInViewport()

    const list = dialog.locator(".amy-rows")
    const sizes = await list.evaluate((el) => [el.clientHeight, el.scrollHeight])
    expect(sizes[1]).toBeGreaterThan(sizes[0])
    await list.evaluate((el) => (el.scrollTop = el.scrollHeight))
    await expect(dialog.getByText("Virgo guide")).toBeInViewport()
    await expect(checkout).toBeInViewport()
  })

  test("buys a guide from the bag through to the thank-you page", async ({ page }) => {
    await page.goto("/amy/guides")
    await page.getByRole("button", { name: "Add Aries guide to bag" }).click()
    const bag = page.getByRole("button", { name: "Bag, 1 item" })
    await expect(bag).toBeVisible()

    await bag.click()
    await page
      .getByRole("dialog", { name: "Your bag" })
      .getByRole("link", { name: /Checkout/ })
      .click()
    await expect(page).toHaveURL(/\/amy\/checkout$/)

    await page.getByLabel("Your name").fill("Maya Laurent")
    await page.getByLabel("Email").fill("maya@example.com")
    await page.getByRole("button", { name: "Pay with Apple Pay" }).click()

    await expect(page).toHaveURL(/\/amy\/thank-you$/, { timeout: 15000 })
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Thank you, Maya")
  })

  test("phone menu opens over the sky and follows a link", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto("/amy")
    await page.getByRole("button", { name: "Menu" }).click()
    const menu = page.getByRole("dialog", { name: "Menu" })
    await expect(menu).toBeVisible()
    await expect(menu.getByText("One for each sun sign, $25")).toBeVisible()
    await menu.getByRole("link", { name: /Guides/ }).click()
    await expect(page).toHaveURL(/\/amy\/guides$/)
    await expect(menu).toHaveCount(0)
  })

  test("phone bag is a bottom sheet that dims the whole screen", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto("/amy/guides")
    await page.getByRole("button", { name: "Add Leo guide to bag" }).click()
    await page.getByRole("button", { name: "Bag, 1 item" }).click()

    const scrim = page.locator(".amy-bag-scrim")
    await expect(scrim).toBeVisible()
    const box = await scrim.boundingBox()
    expect(box?.y).toBe(0)
    expect(box?.height).toBe(844)

    const sheet = page.getByRole("dialog", { name: "Your bag" })
    // The sheet slides up, so wait until it has settled against the bottom edge
    await expect
      .poll(async () => {
        const sheetBox = await sheet.boundingBox()
        return Math.round((sheetBox?.y ?? 0) + (sheetBox?.height ?? 0))
      })
      .toBe(844)

    await scrim.click({ position: { x: 195, y: 100 } })
    await expect(sheet).toHaveCount(0)
  })
})

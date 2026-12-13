import { expect, test, type Page } from "@playwright/test"

/** Every error the page logs or throws, so a test can say there were none. */
function collectErrors(page: Page): string[] {
  const errors: string[] = []
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text())
  })
  page.on("pageerror", (error) => errors.push(error.message))
  return errors
}

const H1 = "Can quantum computers break Bitcoin?"
const WIF = "5HueCGU8rMjxEXxiPuD5BDku4MkFqeZyd4dZ1jvhTVqvbTLvyTJ"
const ADDRESSES: [string, string][] = [
  ["1BgGZ9tcN4rm9KBzDn7KprQz87SZ26SAMH", "Hidden behind a hash"],
  ["3J98t1WpEZ73CNmQviecrnyiWrnqRhWNLy", "Depends what's inside"],
  ["bc1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t4", "Hidden behind a hash"],
  ["bc1qrp33g0q5c5txsp9arysrx4k6zdkfs4nce4xj0gdcccefvpysxf3qccfmv3", "Depends what's inside"],
  ["bc1p0xlxvlhemja6c4dqv22uapctqupfhlxm9h8z3k2e72q4k9hcz7vqzk5jj0", "Public key on show"],
]

const addressBox = (page: Page) => page.getByRole("textbox", { name: "Bitcoin address" })
const verdictHeading = (page: Page) => page.locator(".bq-verdict h3")

test.describe("Bitcoin quantum explainer", () => {
  for (const [tone, hour] of [
    ["day", 12],
    ["night", 0],
  ] as const) {
    test(`loads by ${tone} with no errors`, async ({ page }) => {
      const errors = collectErrors(page)
      await page.goto(`/bitcoin-quantum?hour=${hour}&weather=clear`)
      await expect(page.getByRole("heading", { level: 1, name: H1 })).toBeVisible()
      await expect(page.locator(".bitcoin")).toHaveAttribute("data-tone", tone)
      expect(errors).toEqual([])
    })
  }

  test("stepping twice from G at k = 29 lands on 3G", async ({ page }) => {
    await page.goto("/bitcoin-quantum?hour=12&weather=clear")
    const stepper = page.locator(".bq-stepper")
    await stepper.getByRole("button", { name: "Step" }).click()
    await stepper.getByRole("button", { name: "Step" }).click()
    await expect(stepper.getByRole("status")).toContainText("3G = (62, 63)")
  })

  test("the checker reads each address type", async ({ page }) => {
    await page.goto("/bitcoin-quantum?hour=12&weather=clear")
    for (const [address, heading] of ADDRESSES) {
      await addressBox(page).fill(address)
      await expect(verdictHeading(page)).toHaveText(heading)
    }
  })

  test("a private key is stopped and cleared", async ({ page }) => {
    await page.goto("/bitcoin-quantum?hour=12&weather=clear")
    await addressBox(page).fill(WIF)
    await expect(verdictHeading(page)).toHaveText("Stopped")
    await expect(addressBox(page)).toHaveValue("")
    expect(await page.content()).not.toContain(WIF)
  })

  test("checking makes no network request and leaves the URL alone", async ({ page }) => {
    await page.goto("/bitcoin-quantum?hour=12&weather=clear")
    await page.waitForLoadState("networkidle")
    const before = page.url()
    const requests: string[] = []
    page.on("request", (request) => requests.push(request.url()))
    await addressBox(page).pressSequentially(ADDRESSES[4][0], { delay: 5 })
    await addressBox(page).press("Enter")
    await addressBox(page).fill(WIF)
    await expect(verdictHeading(page)).toHaveText("Stopped")
    expect(requests).toEqual([])
    expect(page.url()).toBe(before)
  })

  test("nothing scrolls sideways on a phone", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto("/bitcoin-quantum?hour=12&weather=clear")
    await expect(page.getByRole("heading", { level: 1, name: H1 })).toBeVisible()
    const width = await page.evaluate(() => document.documentElement.scrollWidth)
    expect(width).toBeLessThanOrEqual(390)
  })

  test("the address chain stacks into full-width tiles on a phone", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto("/bitcoin-quantum?hour=12&weather=clear")
    const widths = await page.locator(".bq-chain-step").evaluateAll((tiles) => tiles.map((t) => t.getBoundingClientRect().width))
    expect(widths).toHaveLength(4)
    for (const width of widths) expect(width).toBeGreaterThan(300)
  })
})

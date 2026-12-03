import { readFileSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import { INDEXES } from "@/lib/indexes/catalogue"
import { INDEXES_URL, llmsTxt, sitemapEntries } from "@/lib/writing/feeds"

describe("folk indexes in the feeds", () => {
  it("lists the intro and every index page in the sitemap, but not the Sahm rule on its own", () => {
    const urls = sitemapEntries([]).map((e) => e.url)
    expect(INDEXES_URL).toBe("https://1tx.dev/indexes")
    expect(urls).toContain("https://1tx.dev/indexes")
    expect(urls).toContain("https://1tx.dev/indexes/rv-shipments")
    expect(urls).not.toContain("https://1tx.dev/indexes/sahm")
    for (const def of INDEXES.filter((d) => d.slug !== "sahm")) expect(urls).toContain(`https://1tx.dev/indexes/${def.slug}`)
    expect(new Set(urls).size).toBe(urls.length)
  })

  it("has a folk indexes section in llms.txt after the curve", () => {
    const text = llmsTxt([])
    expect(text).toContain("## Folk indexes")
    expect(text.indexOf("## Folk indexes")).toBeGreaterThan(text.indexOf("## Curve"))
    expect(text).toContain("(https://1tx.dev/indexes)")
    expect(text).not.toMatch(/[–—]/)
  })

  it("refreshes the data on weekdays after the curve", () => {
    const vercel = JSON.parse(readFileSync(path.join(process.cwd(), "vercel.json"), "utf8")) as { crons: { path: string; schedule: string }[] }
    expect(vercel.crons).toContainEqual({ path: "/api/cron/indexes", schedule: "15 13 * * 1-5" })
  })
})

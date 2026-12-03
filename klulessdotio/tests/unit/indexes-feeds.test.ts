import { readFileSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import { INDEXES } from "@/lib/indexes/catalogue"
import { INDEXES_URL, llmsFullTxt, llmsTxt, sitemapEntries } from "@/lib/writing/feeds"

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

  it("lists every index page in llms.txt, each with its one-line hook", () => {
    const section = llmsTxt([]).split("## Folk indexes")[1].split("## About")[0]
    for (const def of INDEXES.filter((d) => d.slug !== "sahm")) expect(section).toContain(`- [${def.name}](https://1tx.dev/indexes/${def.slug}): ${def.hook}`)
    expect(section).not.toContain("/indexes/sahm")
  })

  it("puts each index's story in llms-full.txt, after the posts", () => {
    const text = llmsFullTxt([])
    const section = text.split("# Folk indexes\n")[1] ?? ""
    expect(section).toContain("https://1tx.dev/indexes")
    for (const def of INDEXES) {
      expect(section).toContain(`## ${def.name}`)
      for (const part of [def.measures, def.origin, def.right, def.wrong, def.early]) expect(section).toContain(part)
    }
    expect(section).toContain("### How early it called it")
    expect(section).not.toMatch(/[–—]/)
  })

  it("lists SEC_USER_AGENT in the env example, with no value filled in", () => {
    const example = readFileSync(path.join(process.cwd(), ".env.local.example"), "utf8")
    expect(example).toMatch(/^SEC_USER_AGENT=$/m)
  })

  it("refreshes the data on weekdays after the curve", () => {
    const vercel = JSON.parse(readFileSync(path.join(process.cwd(), "vercel.json"), "utf8")) as { crons: { path: string; schedule: string }[] }
    expect(vercel.crons).toContainEqual({ path: "/api/cron/indexes", schedule: "15 13 * * 1-5" })
  })
})

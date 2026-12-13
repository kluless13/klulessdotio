import { describe, expect, it } from "vitest"
import { FAQ } from "@/lib/bitcoin/copy"
import { DESCRIPTION, TITLE, bitcoinMetadata, breadcrumbs, faqJsonLd, techArticleJsonLd } from "@/lib/bitcoin/seo"
import { BITCOIN_QUANTUM_URL, llmsFullTxt, llmsTxt, sitemapEntries } from "@/lib/writing/feeds"

describe("bitcoin quantum SEO", () => {
  it("has a title within 70 characters", () => {
    expect(TITLE).toBe("Can quantum computers break Bitcoin? · Angad Maniyambath")
    expect(TITLE.length).toBeLessThanOrEqual(70)
  })

  it("has a 120 to 160 character description with no dashes", () => {
    expect(DESCRIPTION.length).toBeGreaterThanOrEqual(120)
    expect(DESCRIPTION.length).toBeLessThanOrEqual(160)
    expect(DESCRIPTION).not.toMatch(/[—–]/)
  })

  it("leaves the share image to the route's own opengraph-image", () => {
    const meta = bitcoinMetadata()
    expect(meta.alternates?.canonical).toBe(BITCOIN_QUANTUM_URL)
    expect(meta.openGraph).not.toHaveProperty("images")
    expect(meta.twitter).not.toHaveProperty("images")
  })

  it("lists the page once in the sitemap", () => {
    expect(BITCOIN_QUANTUM_URL).toBe("https://1tx.dev/bitcoin-quantum")
    expect(sitemapEntries([]).filter((e) => e.url === BITCOIN_QUANTUM_URL)).toHaveLength(1)
  })

  it("adds an Explainers section to llms.txt between Folk indexes and About", () => {
    const txt = llmsTxt([])
    const line = `- [Can quantum computers break Bitcoin?](${BITCOIN_QUANTUM_URL})`
    const at = txt.indexOf(line)
    expect(at).toBeGreaterThan(txt.indexOf("## Folk indexes"))
    expect(at).toBeLessThan(txt.indexOf("## About"))
    expect(txt.indexOf("## Explainers")).toBeLessThan(at)
  })

  it("puts every FAQ question in llms-full.txt", () => {
    const full = llmsFullTxt([])
    for (const { q } of FAQ) expect(full).toContain(q)
    expect(full).toContain(BITCOIN_QUANTUM_URL)
  })

  it("builds an FAQPage with one entry per question", () => {
    const faq = faqJsonLd()
    expect(faq["@type"]).toBe("FAQPage")
    expect(faq.mainEntity).toHaveLength(FAQ.length)
    expect(faq.mainEntity[0].acceptedAnswer.text).toBe(FAQ[0].a)
  })

  it("builds a TechArticle with dates and author", () => {
    const article = techArticleJsonLd()
    expect(article["@type"]).toBe("TechArticle")
    expect(article.headline).toBe("Can quantum computers break Bitcoin?")
    expect(article.datePublished).toBe("2026-12-13")
    expect(article.dateModified).toBe("2026-12-13")
    expect(article.author.name).toBe("Angad Maniyambath")
  })

  it("builds a two-step breadcrumb", () => {
    expect(breadcrumbs().itemListElement.map((i: { name: string }) => i.name)).toEqual(["Home", "Can quantum computers break Bitcoin?"])
  })
})

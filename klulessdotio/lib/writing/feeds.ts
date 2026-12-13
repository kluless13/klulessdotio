import type { MetadataRoute } from "next"
import { SITE_DESCRIPTION } from "@/lib/content"
import { LIBRARY_UPDATED } from "@/content/library"
import { INDEXES } from "@/lib/indexes/catalogue"
import { ROBOTS_PITCH, ROBOTS_UPDATED, ROBOTS_URL } from "@/lib/robots/content"
import { allItems } from "@/lib/library/catalogue"
import type { Post } from "@/lib/writing/types"
import { bitcoinMarkdown } from "@/lib/bitcoin/markdown"
import { embedsToMarkdown } from "./embeds"
import { SITE_URL } from "@/lib/site"

export { SITE_URL }

export const AI_CRAWLERS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "PerplexityBot",
  "Google-Extended",
  "Applebot-Extended",
] as const

const SUMMARY = SITE_DESCRIPTION
const INTRO =
  "Angad Maniyambath is Head of AI at Truflation. He writes research and essays on prediction markets, AI and building."

export const LIBRARY_URL = `${SITE_URL}/library`
export const KIT_URL = `${SITE_URL}/kit`
export const CURVE_URL = `${SITE_URL}/curve`
export const INDEXES_URL = `${SITE_URL}/indexes`
export const BITCOIN_QUANTUM_URL = `${SITE_URL}/bitcoin-quantum`
const KIT_UPDATED = "2026-11-10"
const CURVE_UPDATED = "2026-11-29"
const INDEXES_UPDATED = "2026-12-03"
const BITCOIN_QUANTUM_UPDATED = "2026-12-13"
// The Sahm rule is the intro page itself, so it has no page of its own.
const INDEX_PAGES = INDEXES.filter((def) => def.slug !== "sahm")
const postUrl = (slug: string) => `${SITE_URL}/writing/${slug}`

export function sitemapEntries(posts: readonly Post[]): { url: string; lastModified: string }[] {
  const latest = posts.reduce((m, p) => ((p.updated ?? p.date) > m ? (p.updated ?? p.date) : m), "") || "2026-11-09"
  return [
    { url: `${SITE_URL}/`, lastModified: latest },
    { url: `${SITE_URL}/writing`, lastModified: latest },
    { url: `${SITE_URL}/about`, lastModified: latest },
    ...posts.map((p) => ({ url: postUrl(p.slug), lastModified: p.updated ?? p.date })),
    { url: LIBRARY_URL, lastModified: LIBRARY_UPDATED },
    ...allItems().map((item) => ({ url: `${LIBRARY_URL}/${item.slug}`, lastModified: LIBRARY_UPDATED })),
    { url: KIT_URL, lastModified: KIT_UPDATED },
    { url: CURVE_URL, lastModified: CURVE_UPDATED },
    { url: INDEXES_URL, lastModified: INDEXES_UPDATED },
    ...INDEX_PAGES.map((def) => ({ url: `${INDEXES_URL}/${def.slug}`, lastModified: INDEXES_UPDATED })),
    { url: ROBOTS_URL, lastModified: ROBOTS_UPDATED },
    { url: BITCOIN_QUANTUM_URL, lastModified: BITCOIN_QUANTUM_UPDATED },
  ]
}

export function robotsRules(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: "/api/" },
      ...AI_CRAWLERS.map((userAgent) => ({ userAgent, allow: "/", disallow: "/api/" })),
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  }
}

const XML_ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&apos;",
}
const escapeXml = (s: string) => s.replace(/[&<>"']/g, (c) => XML_ESCAPES[c])

export function rssXml(posts: readonly Post[]): string {
  const items = posts.map((p) => {
    const url = escapeXml(postUrl(p.slug))
    return [
      "    <item>",
      `      <title>${escapeXml(p.title)}</title>`,
      `      <link>${url}</link>`,
      `      <guid>${url}</guid>`,
      `      <pubDate>${new Date(`${p.date}T00:00:00Z`).toUTCString()}</pubDate>`,
      `      <description>${escapeXml(p.description)}</description>`,
      "    </item>",
    ].join("\n")
  })
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    "  <channel>",
    "    <title>Angad Maniyambath, writing</title>",
    `    <link>${SITE_URL}/writing</link>`,
    `    <atom:link href="${SITE_URL}/writing/rss.xml" rel="self" type="application/rss+xml" />`,
    `    <description>${escapeXml(INTRO)}</description>`,
    "    <language>en</language>",
    ...items,
    "  </channel>",
    "</rss>",
    "",
  ].join("\n")
}

const header = () => `# Angad Maniyambath\n\n> ${SUMMARY}\n\n${INTRO}\n`

const INDEXES_PITCH = "Lipstick, cardboard boxes, Super Bowls. The odd things people swear can call a recession, checked against real data."
const indexUrl = (slug: string) => (slug === "sahm" ? INDEXES_URL : `${INDEXES_URL}/${slug}`)

/** The intro page, then one line per index page. */
const indexLines = () => [`- [Folk indexes](${INDEXES_URL}): ${INDEXES_PITCH}`, ...INDEX_PAGES.map((def) => `- [${def.name}](${indexUrl(def.slug)}): ${def.hook}`)]

const STORY_PARTS = [
  ["measures", "What it measures"],
  ["origin", "Where it came from"],
  ["right", "What it got right"],
  ["wrong", "What it got wrong"],
  ["early", "How early it called it"],
] as const

/** Each index's story as it reads on its page. Live charts and counts stay on the site. */
function indexesMarkdown(): string {
  const pages = INDEXES.map((def) => {
    const parts = STORY_PARTS.map(([key, title]) => `### ${title}\n\n${def[key]}`)
    return `## ${def.name}\n\n${indexUrl(def.slug)}\n\n${parts.join("\n\n")}\n`
  })
  return `# Folk indexes\n\n${INDEXES_URL}\n\n${INDEXES_PITCH}\n\n${pages.join("\n")}`
}

export function llmsTxt(posts: readonly Post[]): string {
  const lines = posts.map((p) => `- [${p.title}](${postUrl(p.slug)}.md): ${p.description}`)
  const library = [
    `- [Library](${LIBRARY_URL}): Fonts and buttons I keep coming back to.`,
    ...allItems().map((item) => `- [${item.name}](${LIBRARY_URL}/${item.slug}): ${item.note}`),
  ]
  return `${header()}\n## Writing\n\n${lines.join("\n")}\n\n## Library\n\n${library.join("\n")}\n\n## Starter kit\n\n- [Starter kit](${KIT_URL}): A free starter kit for getting AI agents to do real work in your tools. No code.\n\n## Curve\n\n- [Curve blocks](${CURVE_URL}): A live read of the US Treasury yield curve: what the market is pricing, how unusual it is, and what changed.\n\n## Folk indexes\n\n${indexLines().join("\n")}\n\n## Robot training data\n\n- [Who gets paid to teach a robot?](${ROBOTS_URL}): ${ROBOTS_PITCH}\n\n## Explainers\n\n- [Can quantum computers break Bitcoin?](${BITCOIN_QUANTUM_URL}): How Bitcoin's keys work, drawn on a circle, and what a quantum computer would break. Signatures, not hashes.\n\n## About\n\n- [About](${SITE_URL}/about)\n`
}

/** Plain-markdown consumers have no base URL, so relative image and site links become absolute. */
function absolutise(body: string, slug: string): string {
  return body.replace(/\]\(images\//g, `](${postUrl(slug)}/`).replace(/\]\(\/(?!\/)/g, `](${SITE_URL}/`)
}

export function postMarkdown(post: Post): string {
  return `# ${post.title}\n\n${postUrl(post.slug)}\n${post.date}\n\n${absolutise(embedsToMarkdown(post.body.trim()), post.slug)}\n`
}

export function llmsFullTxt(posts: readonly Post[]): string {
  return `${header()}\n${posts.map(postMarkdown).join("\n")}\n${indexesMarkdown()}\n${bitcoinMarkdown(BITCOIN_QUANTUM_URL)}`
}

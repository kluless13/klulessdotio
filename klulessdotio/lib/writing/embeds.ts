import type { Element, ElementContent } from "hast"
import { BUTTONS } from "@/content/library"
import { POSTERS } from "@/lib/posters"
import { toolBySlug } from "./tools"

/**
 * Blocks a post can hold, written as fenced code with one of these languages:
 *   ```buttons   one Library button slug per line, shown live on the page
 *   ```posters   one "poster-slug | alt text" per line, shown as a grid
 *   ```tools     one tool slug per line, shown as chips with logos
 */
export type EmbedLang = "buttons" | "posters" | "tools"

export interface EmbedButton {
  slug: string
  name: string
}

const LANGS: readonly EmbedLang[] = ["buttons", "posters", "tools"]

const text = (value: string): ElementContent => ({ type: "text", value })

function el(tagName: string, properties: Element["properties"], children: ElementContent[] = []): Element {
  return { type: "element", tagName, properties, children }
}

function lines(body: string, lang: EmbedLang): string[] {
  const found = body.split("\n").map((line) => line.trim()).filter(Boolean)
  if (found.length === 0) throw new Error(`A ${lang} block in a post is empty`)
  return found
}

/** The language and text of a fenced block that is one of ours, else undefined. */
export function embedOf(node: Element): { lang: EmbedLang; body: string } | undefined {
  const code = node.tagName === "pre" ? node.children.find((c): c is Element => c.type === "element") : undefined
  const classes = code?.tagName === "code" ? code.properties?.className : undefined
  const lang = Array.isArray(classes) ? LANGS.find((l) => classes.includes(`language-${l}`)) : undefined
  if (!code || !lang) return undefined
  const body = code.children.map((c) => (c.type === "text" ? c.value : "")).join("")
  return { lang, body }
}

export function embedButtons(body: string): EmbedButton[] {
  return lines(body, "buttons").map((slug) => {
    const item = BUTTONS.find((button) => button.slug === slug)
    if (!item) throw new Error(`A post asks for a Library button that doesn't exist: ${slug}`)
    return { slug, name: item.name }
  })
}

/** Stands in for the live buttons wherever the HTML is read on its own, as in the feeds. */
export function buttonsElement(buttons: readonly EmbedButton[]): Element {
  const links = buttons.flatMap((b, i) => {
    const link = el("a", { href: `/library/${b.slug}` }, [text(b.name)])
    return i === 0 ? [link] : [text(", "), link]
  })
  const lead = buttons.length === 1 ? "Try it in the Library: " : "Try them in the Library: "
  return el("div", { className: ["post-buttons-feed"], dataButtons: buttons.map((b) => b.slug).join(" ") }, [
    el("p", {}, [text(lead), ...links, text(".")]),
  ])
}

/** The buttons a node from buttonsElement holds, else undefined. */
export function buttonsOf(node: Element): EmbedButton[] | undefined {
  const slugs = node.properties?.dataButtons
  return typeof slugs === "string" ? embedButtons(slugs.split(" ").join("\n")) : undefined
}

function columns(count: number): number {
  if (count === 1) return 1
  return count === 2 || count === 4 ? 2 : 3
}

export function postersElement(body: string, caption?: ElementContent[]): Element {
  const images = posterLines(body).map(({ slug, alt }) => {
    const poster = POSTERS.find((p) => p.slug === slug)
    if (!poster) throw new Error(`A post asks for a poster that doesn't exist: ${slug}`)
    if (!alt) throw new Error(`A poster in a post needs alt text after a |: ${slug}`)
    const src = `/p/${slug}.webp`
    return el("img", { src, alt, width: poster.w, height: poster.h, loading: "lazy", decoding: "async" })
  })
  const children: ElementContent[] = [el("div", { className: ["post-posters-grid"] }, images)]
  if (caption) children.push(el("figcaption", {}, caption))
  return el("figure", { className: ["post-posters"], dataCols: String(columns(images.length)) }, children)
}

export function toolsElement(body: string): Element {
  const chips = lines(body, "tools").map((slug) => {
    const tool = toolBySlug(slug)
    if (!tool) throw new Error(`A post asks for a tool that isn't listed: ${slug}`)
    const logo = el("img", {
      className: ["post-tool-logo"],
      src: tool.logo,
      alt: "",
      width: 28,
      height: 28,
      loading: "lazy",
      decoding: "async",
    })
    return el("a", { className: ["post-tool"], href: tool.href, rel: ["noopener"] }, [logo, el("span", {}, [text(tool.name)])])
  })
  return el("div", { className: ["post-tools"] }, chips)
}

function posterLines(body: string): { slug: string; alt: string }[] {
  return lines(body, "posters").map((line) => {
    const split = line.indexOf("|")
    return { slug: (split === -1 ? line : line.slice(0, split)).trim(), alt: split === -1 ? "" : line.slice(split + 1).trim() }
  })
}

function blockMarkdown(lang: EmbedLang, body: string): string {
  if (lang === "posters") return posterLines(body).map((p) => `![${p.alt}](/p/${p.slug}.webp)`).join("\n\n")
  if (lang === "tools") {
    return lines(body, "tools")
      .map((slug) => {
        const tool = toolBySlug(slug)
        if (!tool) throw new Error(`A post asks for a tool that isn't listed: ${slug}`)
        return `[${tool.name}](${tool.href})`
      })
      .join(", ")
  }
  const buttons = embedButtons(body)
  const lead = buttons.length === 1 ? "Try it in the Library" : "Try them in the Library"
  return `${lead}: ${buttons.map((b) => `[${b.name}](/library/${b.slug})`).join(", ")}.`
}

/** Swaps the blocks for plain markdown, for readers of the .md copy and llms-full.txt. */
export function embedsToMarkdown(markdown: string): string {
  return markdown.replace(/^```(buttons|posters|tools)\n([\s\S]*?)\n```$/gm, (_, lang: EmbedLang, body: string) =>
    blockMarkdown(lang, body),
  )
}

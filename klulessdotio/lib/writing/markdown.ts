import fs from "node:fs"
import path from "node:path"
import { unified } from "unified"
import remarkParse from "remark-parse"
import remarkGfm from "remark-gfm"
import remarkRehype from "remark-rehype"
import rehypeStringify from "rehype-stringify"
import type { Element, ElementContent, Root, RootContent } from "hast"
import { buttonsElement, buttonsOf, embedButtons, embedOf, postersElement, toolsElement, type EmbedButton } from "./embeds"

type HasFile = (publicPath: string) => boolean

const OWN_HOSTS = new Set(["1tx.dev", "www.1tx.dev"])

const defaultHasFile: HasFile = (publicPath) =>
  fs.existsSync(path.join(process.cwd(), "public", publicPath))

function isElement(node: RootContent | ElementContent | undefined, tag?: string): node is Element {
  return !!node && node.type === "element" && (!tag || node.tagName === tag)
}

const isBlank = (node: RootContent | ElementContent) =>
  node.type === "text" && node.value.trim() === ""

function meaningful(node: Element): ElementContent[] {
  return node.children.filter((c) => !isBlank(c))
}

function soleChild(node: Element, tag: string): Element | undefined {
  const kids = meaningful(node)
  return kids.length === 1 && isElement(kids[0], tag) ? kids[0] : undefined
}

function externalHref(href: unknown): boolean {
  if (typeof href !== "string" || !/^https?:\/\//i.test(href)) return false
  try {
    return !OWN_HOSTS.has(new URL(href).hostname)
  } catch {
    return false
  }
}

function resolveSrc(src: string, slug: string): string {
  return src.startsWith("images/") ? `/writing/${slug}/${src.slice("images/".length)}` : src
}

function darkSrc(src: string): string | undefined {
  const match = /^(.*)(\.[A-Za-z0-9]+)$/.exec(src)
  return match ? `${match[1]}-dark${match[2]}` : undefined
}

function makeImg(src: string, alt: string, className?: string): Element {
  const properties: Element["properties"] = { src, alt, loading: "lazy", decoding: "async" }
  if (className) properties.className = [className]
  return { type: "element", tagName: "img", properties, children: [] }
}

function buildFigure(img: Element, caption: ElementContent[], hasFile: HasFile): Element {
  const src = String(img.properties?.src ?? "")
  const alt = String(img.properties?.alt ?? "")
  const dark = darkSrc(src)
  const paired = !!dark && hasFile(dark)
  const images = paired
    ? [makeImg(src, alt, "fig-light"), makeImg(dark, alt, "fig-dark")]
    : [makeImg(src, alt)]
  const figcaption: Element = { type: "element", tagName: "figcaption", properties: {}, children: caption }
  return {
    type: "element",
    tagName: "figure",
    properties: { className: paired ? ["post-figure"] : ["post-figure", "fig-card"] },
    children: [...images, figcaption],
  }
}

/** The children of an italic-only paragraph after index i (blank lines skipped), and where it sits. */
function captionAfter(children: RootContent[], i: number): { caption: ElementContent[]; at: number } | undefined {
  let j = i + 1
  while (j < children.length && isBlank(children[j])) j++
  const next = children[j]
  const em = isElement(next, "p") ? soleChild(next, "em") : undefined
  return em ? { caption: em.children, at: j } : undefined
}

function embedBlock(node: Element, children: RootContent[], i: number): { block: Element; skipTo: number } | undefined {
  const embed = embedOf(node)
  if (!embed) return undefined
  if (embed.lang === "buttons") return { block: buttonsElement(embedButtons(embed.body)), skipTo: i }
  if (embed.lang === "tools") return { block: toolsElement(embed.body), skipTo: i }
  const after = captionAfter(children, i)
  return { block: postersElement(embed.body, after?.caption), skipTo: after?.at ?? i }
}

function transformBlocks(children: RootContent[], hasFile: HasFile): RootContent[] {
  const out: RootContent[] = []
  for (let i = 0; i < children.length; i++) {
    const node = children[i]
    const embed = isElement(node) ? embedBlock(node, children, i) : undefined
    if (embed) {
      out.push(embed.block)
      i = embed.skipTo
      continue
    }
    const img = isElement(node, "p") ? soleChild(node, "img") : undefined
    if (!img) {
      out.push(wrapTable(node))
      continue
    }
    const after = captionAfter(children, i)
    const caption: ElementContent[] = after?.caption ?? [{ type: "text", value: String(img.properties?.alt ?? "") }]
    out.push(buildFigure(img, caption, hasFile))
    if (after) i = after.at
  }
  return out
}

function wrapTable(node: RootContent): RootContent {
  if (!isElement(node, "table")) return node
  return { type: "element", tagName: "div", properties: { className: ["post-table"] }, children: [node] }
}

function mapElements(node: Element, slug: string): Element {
  const children = node.children.map((c) => (isElement(c) ? mapElements(c, slug) : c))
  let properties = node.properties ?? {}
  if (node.tagName === "img") {
    properties = {
      ...properties,
      src: resolveSrc(String(properties.src ?? ""), slug),
      loading: "lazy",
      decoding: "async",
    }
  }
  if (node.tagName === "a" && externalHref(properties.href)) {
    properties = { ...properties, rel: ["noopener"] }
  }
  return { ...node, properties, children }
}

function rehypePost(slug: string, hasFile: HasFile) {
  return (tree: Root): Root => {
    const mapped = tree.children.map((c) => (isElement(c) ? mapElements(c, slug) : c))
    return { ...tree, children: transformBlocks(mapped, hasFile) }
  }
}

async function postTree(markdown: string, slug: string, hasFile: HasFile): Promise<Root> {
  const processor = unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkRehype)
    .use(() => rehypePost(slug, hasFile))
  return (await processor.run(processor.parse(markdown))) as Root
}

const stringify = (children: RootContent[]): string =>
  unified().use(rehypeStringify).stringify({ type: "root", children })

export async function renderMarkdown(
  markdown: string,
  slug: string,
  hasFile: HasFile = defaultHasFile,
): Promise<string> {
  return stringify((await postTree(markdown, slug, hasFile)).children)
}

export type PostSegment = { kind: "html"; html: string } | { kind: "buttons"; buttons: EmbedButton[] }

/** The post as HTML, split wherever live Library buttons sit, so the page can render those as components. */
export async function renderPostSegments(
  markdown: string,
  slug: string,
  hasFile: HasFile = defaultHasFile,
): Promise<PostSegment[]> {
  const segments: PostSegment[] = []
  let chunk: RootContent[] = []
  const flush = () => {
    if (chunk.some((node) => !isBlank(node))) segments.push({ kind: "html", html: stringify(chunk) })
    chunk = []
  }
  for (const node of (await postTree(markdown, slug, hasFile)).children) {
    const buttons = isElement(node) ? buttonsOf(node) : undefined
    if (!buttons) {
      chunk = [...chunk, node]
      continue
    }
    flush()
    segments.push({ kind: "buttons", buttons })
  }
  flush()
  return segments
}

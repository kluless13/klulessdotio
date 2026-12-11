import fs from "node:fs"
import path from "node:path"
import { describe, expect, it, vi } from "vitest"
import { fireEvent, render, screen } from "@testing-library/react"
import { PostButtons } from "@/components/writing/PostButtons"
import { embedsToMarkdown } from "@/lib/writing/embeds"
import { renderMarkdown, renderPostSegments } from "@/lib/writing/markdown"
import { loadPosts } from "@/lib/writing/posts"
import { TOOLS } from "@/lib/writing/tools"

const { stub } = vi.hoisted(() => ({
  stub: (name: string) => ({ style: { fontFamily: name }, variable: "" }),
}))

vi.mock("next/font/google", () => ({
  Inter: () => stub("Inter Stub"),
  Averia_Serif_Libre: () => stub("Averia Stub"),
  Newsreader: () => stub("Newsreader Stub"),
  EB_Garamond: () => stub("EB Garamond Stub"),
  Fraunces: () => stub("Fraunces Stub"),
}))
vi.mock("geist/font/sans", () => ({ GeistSans: stub("Geist Stub") }))

const none = () => false
const fence = (lang: string, body: string) => "```" + lang + "\n" + body + "\n```"

describe("buttons blocks", () => {
  it("split the post around a live button row", async () => {
    const md = `Before.\n\n${fence("buttons", "weighted\naqua")}\n\nAfter.`
    const segments = await renderPostSegments(md, "s", none)
    expect(segments).toHaveLength(3)
    expect(segments[0]).toEqual({ kind: "html", html: expect.stringContaining("<p>Before.</p>") })
    expect(segments[1]).toEqual({
      kind: "buttons",
      buttons: [
        { slug: "weighted", name: "Weighted" },
        { slug: "aqua", name: "Aqua" },
      ],
    })
    expect(segments[2]).toEqual({ kind: "html", html: expect.stringContaining("<p>After.</p>") })
  })

  it("keep a post without blocks in one piece, the same as renderMarkdown", async () => {
    const md = "# Hi\n\nOne paragraph."
    expect(await renderPostSegments(md, "s", none)).toEqual([{ kind: "html", html: await renderMarkdown(md, "s", none) }])
  })

  it("leave links to the Library in feeds instead of a code block", async () => {
    const html = await renderMarkdown(fence("buttons", "weighted\nluna-start"), "s", none)
    expect(html).not.toContain("<pre>")
    expect(html).toContain('<a href="/library/weighted">Weighted</a>')
    expect(html).toContain('<a href="/library/luna-start">Luna start</a>')
  })

  it("refuse a button the Library doesn't have", async () => {
    await expect(renderMarkdown(fence("buttons", "wieghted"), "s", none)).rejects.toThrow("wieghted")
  })
})

describe("posters blocks", () => {
  const md = fence("posters", "bobbin-study-bobbin-study-5 | Spools in the dark\nbig-mac-index-bigmac-index | A burger pulled apart")

  it("become a grid of the full posters with their size and alt text", async () => {
    const html = await renderMarkdown(md, "s", none)
    expect(html).toContain('<figure class="post-posters" data-cols="2">')
    expect(html).toContain('src="/p/bobbin-study-bobbin-study-5.webp"')
    expect(html).toContain('alt="Spools in the dark"')
    expect(html).toMatch(/width="1131" height="1600"/)
    expect(html).toContain('loading="lazy"')
    expect(html).not.toContain("<figcaption>")
  })

  it("take the italic line after them as the caption", async () => {
    const html = await renderMarkdown(`${md}\n\n*Two of mine.*\n\nNext.`, "s", none)
    expect(html).toContain("<figcaption>Two of mine.</figcaption>")
    expect(html).not.toContain("<em>Two of mine.</em>")
    expect(html).toContain("<p>Next.</p>")
  })

  it("use three columns for three or more, except four", async () => {
    const three = fence("posters", "meta-meta-eps-1 | a\nmeta-meta-eps-2 | b\nmeta-meta-eps-3 | c")
    expect(await renderMarkdown(three, "s", none)).toContain('data-cols="3"')
  })

  it("refuse an unknown poster or one without alt text", async () => {
    await expect(renderMarkdown(fence("posters", "nope | x"), "s", none)).rejects.toThrow("nope")
    await expect(renderMarkdown(fence("posters", "meta-meta-eps-1"), "s", none)).rejects.toThrow("alt")
  })
})

describe("tools blocks", () => {
  it("become chips with each tool's logo, name and link", async () => {
    const html = await renderMarkdown(fence("tools", "paper\nfigma"), "s", none)
    expect(html).toContain('<div class="post-tools">')
    expect(html).toContain('<a class="post-tool" href="https://paper.design" rel="noopener">')
    expect(html).toContain('src="/logos/figma.svg" alt=""')
    expect(html).toContain("<span>Figma</span>")
  })

  it("refuse a tool that isn't listed", async () => {
    await expect(renderMarkdown(fence("tools", "notion"), "s", none)).rejects.toThrow("notion")
  })

  it("have a logo on disk for every tool", () => {
    for (const tool of TOOLS) expect(fs.existsSync(path.join("public", tool.logo))).toBe(true)
  })
})

it("turns the blocks into plain markdown for the .md copy", () => {
  const md = [
    fence("buttons", "weighted\naqua"),
    fence("posters", "meta-meta-eps-1 | A dark portrait"),
    fence("tools", "paper"),
    fence("css", "a {}"),
  ].join("\n\n")
  const out = embedsToMarkdown(md)
  expect(out).toContain("Try them in the Library: [Weighted](/library/weighted), [Aqua](/library/aqua).")
  expect(out).toContain("![A dark portrait](/p/meta-meta-eps-1.webp)")
  expect(out).toContain("[Paper](https://paper.design)")
  expect(out).toContain("```css\na {}\n```")
  expect(out).not.toMatch(/```(buttons|posters|tools)/)
})

it("leaves other code blocks alone", async () => {
  expect(await renderMarkdown(fence("css", "a { color: red }"), "s", none)).toContain('<code class="language-css">')
})

it("renders every published post's blocks", async () => {
  for (const post of loadPosts()) await expect(renderPostSegments(post.body, post.slug)).resolves.toBeTruthy()
})

describe("PostButtons", () => {
  it("shows each button live, named and linked to its Library page", () => {
    render(<PostButtons buttons={[{ slug: "weighted", name: "Weighted" }, { slug: "gel-switch", name: "Gel switch" }]} />)
    expect(screen.getByRole("group", { name: "Gel switch" })).toBeTruthy()
    expect(screen.getByRole("link", { name: "Weighted" }).getAttribute("href")).toBe("/library/weighted")
    expect(screen.getByRole("link", { name: "Gel switch" }).getAttribute("href")).toBe("/library/gel-switch")
    const toggle = screen.getByRole("switch")
    expect(toggle.getAttribute("aria-checked")).toBe("true")
    fireEvent.click(toggle)
    expect(toggle.getAttribute("aria-checked")).toBe("false")
  })
})

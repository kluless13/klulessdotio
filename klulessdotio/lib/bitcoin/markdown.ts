import { BEING_DONE, FAQ, NEWS, SHORT_ANSWER, SOURCES, USES } from "./copy"
import { shortDate } from "./format"

/** The explainer as plain markdown for llms-full.txt: the short answer, the news, the FAQ, what's being done and sources. */
export function bitcoinMarkdown(url: string): string {
  const uses = USES.map((u) => `- ${u.tool}: ${u.what}. ${u.job}`)
  const faq = FAQ.map(({ q, a }) => `### ${q}\n\n${a}`)
  const done = BEING_DONE.map((d) => `- ${d.name} (${d.status}): ${d.text}`)
  const sources = SOURCES.map((s) => `- ${s.who}, [${s.title}](${s.url}), ${shortDate(s.date)}`)
  return [
    `# Can quantum computers break Bitcoin?\n\n${url}\nUpdated ${NEWS.updated}`,
    SHORT_ANSWER,
    `## ${NEWS.title}\n\n${NEWS.paragraphs.join("\n\n")}\n\nWhat it means: ${NEWS.means}`,
    `## Signatures, not encryption\n\n${uses.join("\n")}`,
    `## Questions\n\n${faq.join("\n\n")}`,
    `## What's being done\n\n${done.join("\n")}`,
    `## Sources\n\n${sources.join("\n")}`,
  ].join("\n\n") + "\n"
}

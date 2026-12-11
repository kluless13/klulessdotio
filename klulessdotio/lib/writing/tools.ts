/** Tools a post can show as a chip with its logo. Logos come from Simple Icons (CC0), Paper's from its own site. */
export interface Tool {
  slug: string
  name: string
  href: string
  logo: string
}

export const TOOLS: readonly Tool[] = [
  { slug: "claude-code", name: "Claude Code", href: "https://claude.com/product/claude-code", logo: "/logos/claude-code.svg" },
  { slug: "codex", name: "Codex", href: "https://openai.com/codex/", logo: "/logos/codex.svg" },
  { slug: "obsidian", name: "Obsidian", href: "https://obsidian.md", logo: "/logos/obsidian.svg" },
  { slug: "paper", name: "Paper", href: "https://paper.design", logo: "/logos/paper.png" },
  { slug: "figma", name: "Figma", href: "https://www.figma.com", logo: "/logos/figma.svg" },
  { slug: "vercel", name: "Vercel", href: "https://vercel.com", logo: "/logos/vercel.svg" },
  { slug: "railway", name: "Railway", href: "https://railway.com", logo: "/logos/railway.svg" },
  { slug: "resend", name: "Resend", href: "https://resend.com", logo: "/logos/resend.svg" },
  { slug: "cal-com", name: "Cal.com", href: "https://cal.com", logo: "/logos/cal-com.svg" },
  { slug: "nextjs", name: "Next.js", href: "https://nextjs.org", logo: "/logos/nextjs.svg" },
  { slug: "tailwind", name: "Tailwind CSS", href: "https://tailwindcss.com", logo: "/logos/tailwind.svg" },
  { slug: "github", name: "GitHub", href: "https://github.com", logo: "/logos/github.svg" },
  { slug: "nano-banana", name: "Nano Banana", href: "https://gemini.google/overview/image-generation/", logo: "/logos/nano-banana.svg" },
]

export function toolBySlug(slug: string): Tool | undefined {
  return TOOLS.find((tool) => tool.slug === slug)
}

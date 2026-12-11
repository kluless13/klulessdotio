---
title: "What's the best stack for building a website in 2027?"
description: "Design in Paper, build with Claude Code, use Next.js, host on Vercel, email with Resend, bookings with Cal.com. What each does and what you can skip."
short: "For a personal or small business site in 2027: design it in Paper or Figma, build it with Claude Code, use Next.js and Tailwind, host it on Vercel, send email with Resend and take bookings with Cal.com. Add Railway only if something has to run all the time. Most people need four of these, not eight, and you don't need to know how to code to start."
date: 2026-12-12
category: "AI and building"
---

Design it in Paper or Figma, build it with Claude Code, host it on Vercel, and add Resend and Cal.com when you need email and bookings. That's the stack behind this site, and it's what I'd use again in 2027.

You don't need all of it on day one. Here's each part, in the order you'd meet it.

## The short version

| Step | Tool | Do you need it at the start? |
|---|---|---|
| Design | Paper or Figma | Yes, even a rough one |
| Build | Claude Code | Yes |
| Framework | Next.js and Tailwind | Yes, but the agent handles it |
| Save your work | GitHub | Yes |
| Put it online | Vercel | Yes |
| Your own address | A domain | Yes, buy one early |
| Email | Resend | When you have something to send |
| Bookings | Cal.com | When people want to talk to you |
| Small bits of data | Upstash | When something needs remembering |
| Always-on services | Railway | Probably not |

## 1. Design: Paper or Figma

```tools
paper
figma
```

Start by drawing it. The AI will build whatever you show it, and if you show it nothing, you get [the same site as everyone else](/writing/vibe-coded-website-design-taste).

I use Paper for pages because Claude Code can read the design directly: the exact spacing, fonts and colours. Figma can connect too, and it's the better choice if you already know it. [How I choose between them](/writing/paper-vs-figma-claude-code).

## 2. Build: Claude Code

```tools
claude-code
```

You describe what you want, it writes the code, runs it and fixes what breaks. 145 of the first 205 changes to this site were made with it.

Build one piece at a time. "Make the header from this design" goes well. "Make my website" doesn't. If you've never coded, start with [this guide](/writing/claude-code-if-you-cant-code).

## 3. The framework: Next.js and Tailwind

```tools
nextjs
tailwind
```

This is what the site is made of. Next.js turns the code into pages that load quickly and that search engines can read. Tailwind handles the styling.

You don't have to learn either to begin. I'd still pick them, because they're so widely used that AI agents know them very well. Popular and well documented beats clever and new when an agent does the typing.

## 4. Save your work: GitHub

```tools
github
```

Every version of your site, kept, so you can undo anything. The agent can make a separate copy for each change, and you decide what goes in. That's the safety net that makes it fine to experiment.

## 5. Put it online: Vercel

```tools
vercel
```

Connect it to GitHub once. After that, each change gets its own private preview link, and when you merge it the live site updates within minutes. The preview is the best part. You can open it on your phone before anyone else sees it.

## 6. Your own address

Buy a domain early and point everything at it. It's the one part of this stack you keep whatever else you change. If you ever move, redirect the old address to the new one. I did that when I moved to 1tx.dev.

## 7. Email: Resend

```tools
resend
```

When someone asks for the [starter kit](/kit), Resend sends it. You prove you own your domain by adding a few records, and it's one of the cleanest setups I've been through.

Skip it until you have something worth sending.

## 8. Bookings: Cal.com

```tools
cal-com
```

A link where people pick a time that works for both of you. It takes the "does Tuesday suit you?" emails out of your life, and it can sit inside your own page.

## Vercel or Railway?

```tools
vercel
railway
```

People ask this as if they compete. They mostly do different jobs.

- **Vercel** is for websites: pages, and small bits of code that run when someone visits.
- **Railway** is for things that stay running: a database, a bot, a job that works through a queue all night.

A personal site needs Vercel and not Railway. If you later build something with a moving part that never sleeps, add Railway then. I use both for work.

## What I'd skip

- **A content system.** My posts are plain text files next to the code. If one person writes, that's enough.
- **A big analytics tool.** Vercel's built-in analytics shows which pages people read, and Google Search Console shows what they searched for. Both are enough to start.
- **A component library you don't change.** They're a fine start, but if you leave the defaults, people can tell.

## What it costs

The agent is the main cost. I'm on Claude's $100 a month plan because I build every day, and [a cheaper plan is fine to start](/writing/claude-code-pricing). Most of the rest have a free level that's enough for a small site, so check each one's current limits before you rely on it. A domain is a yearly fee.

## If you want to start today

1. Write one sentence on [what the site should feel like](/writing/how-to-design-a-beautiful-website).
2. Draw one page. Boxes are fine.
3. Ask Claude Code to build that page and nothing else.
4. Put it on Vercel and send the link to one friend.

That's a website. Everything else on this list can wait until you need it.

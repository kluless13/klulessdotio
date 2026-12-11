---
title: "My favourite tools as an AI engineer for 2027"
description: "Two agents to build, Obsidian to remember, Paper and Figma to design, Vercel and Railway to ship, plus Resend and Cal.com. Why each one earned its place."
short: "One tool per job. I build with Claude Code and Codex, remember in Obsidian, design in Paper and Figma, ship on Vercel and Railway, send email with Resend and take bookings with Cal.com. Before I add anything new I ask two things: does it do a job nothing else does, and can my agent use it?"
date: 2026-12-12
category: "AI and building"
---

One tool per job. Claude Code and Codex to build, Obsidian to remember, Paper and Figma to design, Vercel and Railway to ship, and Resend and Cal.com for email and bookings. Most of my work as an AI engineer happens in those nine.

## The short version

| Job | Tool | Why it stays |
|---|---|---|
| Build | Claude Code | Where most of my building happens |
| Build and review | Codex | Heavier backend work, and it checks Claude's |
| Remember | Obsidian | Plain text files I own, connected to Claude |
| Design pages | Paper | Claude reads the design and builds it |
| Design posters | Figma | Where I started, and still the standard |
| Ship websites | Vercel | Merged changes go live in minutes |
| Run services | Railway | For things that need to stay running |
| Send email | Resend | The cleanest setup I've been through |
| Take bookings | Cal.com | One link, and my agent can use it too |

## Build: Claude Code and Codex

```tools
claude-code
codex
```

I pay for both, and it's the one place I break my own rule on purpose. Whichever one didn't build a feature reviews it. If Claude Code wrote it, Codex checks it, and the other way round. They catch different things.

Codex does more of the backend scaling and heavier engineering. Both handle the frontend well now. The details are in [Claude Code vs Codex](/writing/claude-code-vs-codex), and [what they cost](/writing/claude-code-pricing).

## Remember: Obsidian

```tools
obsidian
```

My notes are plain text files on my own computer. Claude can read them, so it starts from what I already know and what I'm working on. I connected the two in January 2026. Here's [how that works](/writing/give-claude-a-memory-of-you).

## Design: Paper and Figma

```tools
paper
figma
```

Figma is where I started. First as a whiteboard, then for prototypes, and then it became the home of my posters. It still is. When a poster needs an image I can't find anywhere, I make it with Nano Banana, Google's image model. Only then, though. [More on that here](/writing/ai-poster-design-without-slop).

Paper is where I design web pages, because Claude can read the design directly and turn it into a working page, sometimes in an afternoon. I compared the two in [Paper vs Figma](/writing/paper-vs-figma-claude-code).

## Ship: Vercel and Railway

```tools
vercel
railway
```

I use both heavily. This site is on Vercel: merge a change, and it's live a few minutes later.

A simple way to split them: Vercel for websites and the small functions behind them, Railway for things that have to keep running, like a worker, a bot or a database. If it answers when someone visits, Vercel. If it works when nobody's looking, Railway.

## Email and bookings: Resend and Cal.com

```tools
resend
cal-com
```

**Resend** sends the [starter kit](/kit) when someone signs up. The thing I remember is setting it up. Proving you own your domain is usually the fiddly part, and this was one of the cleanest versions of it I've done.

**Cal.com** is how people book a call with me. It has an MCP server, which means my agent can check my calendar or set up a new call type when I ask.

## The two questions

Before I add a tool, I ask:

**Does it do a job nothing else here does?** If it overlaps, it has to be clearly better, not just newer.

**Can my agent use it?** This one matters more every month. Claude can connect to Obsidian, Paper, Figma, Resend and Cal.com through [MCP](/writing/what-is-mcp), and run Vercel and Railway from the command line. A tool my agent can't reach costs me twice: once to use it, and again to carry things in and out by hand.

And if I haven't opened something in two weeks, it goes.

## What I stopped using

- **Cursor.** It was my main tool at the start of 2026. Claude Code and Codex got good enough at frontend that I stopped opening it. [The longer story](/writing/cursor-vs-claude-code).
- **Notion.** Too slow and too complex for one person.
- **Canva.** Paper and Figma do it better.
- **Linear and Slack,** for my own projects. They solve problems I don't have when I'm working alone.

## What I'd start with

Not nine tools. One agent, and one small thing you want to exist. Add notes when you're tired of repeating yourself, hosting when you want someone else to see it, and design tools when you start caring how it looks.

If you're building a website, I've written out [the whole stack, step by step](/writing/best-stack-to-build-a-website-2027). And the free [starter kit](/kit) walks you through setting up your first agent.

---
title: "Paper vs Figma: which is better with Claude Code?"
description: "Paper for designing web pages an agent will build. Figma for posters, polished graphics and teams. How I use both, and what each one is for."
short: "If Claude Code is going to build your design, I'd use Paper: its designs are already made of HTML and CSS, and the agent can read and edit them directly. For posters, polished graphics and work with a team, I'd use Figma. I use both. Figma connects to Claude too, so if you already know it, you don't have to switch."
date: 2026-12-12
category: "AI and building"
---

For a web page that Claude Code will build, I use Paper. For posters and polished graphics, I use Figma. If you work in a team that already lives in Figma, stay there, because it connects to Claude as well.

I started in Figma and came to Paper later. Every page on this site started as a design in Paper.

## The short version

| | Paper | Figma |
|---|---|---|
| Best for | Pages an agent will build | Posters, graphics, design teams |
| Designs are made of | HTML and CSS, like the web | Figma's own format |
| Works with Claude Code | Yes, through MCP | Yes, through MCP |
| Can the agent edit the design? | Yes | Yes |
| How established | New, changing quickly | The standard |
| What I use it for | This website | My posters |

## Why Paper suits an agent

```tools
paper
```

[Paper](https://paper.design) is built on web standards, so what you draw is already made of the same stuff as a web page. When Claude reads a design, there isn't much to translate. The spacing, fonts and colours are what they'll be in the code.

It goes the other way too. Paper has an [MCP server](https://paper.design/docs/mcp), which is the standard way to [connect a tool to an AI](/writing/what-is-mcp). Claude can read a page, draw a new version next to it, or change the text. I'll ask for three takes on a layout, pick one, and say what's wrong with it.

That loop is why I like it. I can go from an approved design to a working page in an afternoon.

## Why I still use Figma

```tools
figma
```

Figma is where I started: first as a whiteboard, then for frames and prototypes. It then became the home of my posters, and it still is.

It's the standard for good reasons. More people know it, more tutorials exist, and there are years of plugins and shared files. If you hire a designer, they'll almost certainly send you a Figma file. And for a poster, where nothing needs to become code, Paper's main advantage doesn't matter.

## Doesn't Figma work with Claude Code too?

Yes. Figma has [its own MCP server](https://help.figma.com/hc/en-us/articles/32132100833559-Guide-to-the-Figma-MCP-server), and Claude can read a design from it or write one into it. Writing to the canvas needs a paid plan. So this isn't a choice between one that works and one that doesn't.

The difference is how close the design is to the finished page. Figma was made for people to design and then hand over to developers. Paper assumes from the start that an agent is in the room.

## How to set up Paper with Claude Code

```tools
paper
claude-code
```

Paper's [own instructions](https://paper.design/docs/mcp) are the ones to follow, since they change. At the time of writing:

1. Install the Paper desktop app and open a file.
2. Open the MCP panel and click "Add to Claude".
3. Restart Claude Code and type `/mcp` to check it's connected.
4. Ask something small first, like "what's on this page?"

Then try: "Read this design and build it as a page. Use the exact spacing, fonts and colours. Ask me if anything is unclear."

## What it costs

When I checked in December 2026, Paper's [free plan](https://paper.design/pricing) allowed 100 agent calls a week. That's enough to try it, but an agent can use several calls on one request, so you'll reach it quickly on a real project. Pro was $16 a month per editor, paid yearly, with a limit of a million calls a week.

## Which should you pick?

- **Building your own site with an agent:** Paper.
- **Already good at Figma:** stay, and connect it.
- **Making posters, social graphics or brand work:** Figma.
- **Working with designers:** whatever they use.

Whichever one you choose, the important part is drawing the page before you ask for code. That's what stops it looking like [everyone else's](/writing/vibe-coded-website-design-taste).

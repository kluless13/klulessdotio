---
title: "Cursor vs Claude Code: which should you use for what?"
description: "Claude Code if you want it built, Cursor if you want to write the code yourself. I started in Cursor and moved to Claude Code. Here's why."
short: "Use Claude Code when you want something built for you, and Cursor when you want to write the code yourself with AI helping. I started in Cursor, moved my building to Claude Code, and a few months ago stopped using Cursor at all. If you can't code yet, start with Claude Code."
date: 2026-12-07
category: "AI and building"
---

Use Claude Code when you want something built for you, and Cursor when you want to write the code yourself with AI helping. Claude Code is an agent you give directions to. Cursor is a code editor where you're still the one driving.

I've used both heavily. In January 2026 Cursor was my main tool. Then the building moved to Claude Code, with Cursor kept for frontend polish. A few months ago I stopped opening Cursor at all. If you can't code yet, start with Claude Code. Most comparisons say the opposite. Here's why I disagree.

## The short version

- **Claude Code is an agent.** You describe what you want, and it reads your project, edits the files, runs the commands and checks its own work.
- **Cursor is a code editor with AI built in.** You're looking at the code, and the AI helps you change it.
- **Pick Claude Code** if you want outcomes and are happy to review rather than type.
- **Pick Cursor** if you already write code and want to stay hands-on.
- **My path:** Cursor first, then both, now Claude Code and Codex with no separate editor.

## What each one actually is

Cursor is a code editor, built on VS Code, with AI woven through it. It suggests the next lines as you type, it can make changes across several files when you ask, and you can pick which AI model it uses, Claude included. Everything happens in front of you, in the code.

Claude Code is different in kind. It's an agent you talk to. You tell it the outcome you want, and it goes and does the work: reads the files it needs, writes the changes, runs the tests, reads the errors and tries again. It started in the terminal, and it now also runs in a desktop app, on the web and as an extension inside VS Code or Cursor.

The simplest way I can put it: in Cursor you're driving and the AI is helping. In Claude Code the AI is driving and you're giving directions.

## How my use changed

**January 2026: mostly Cursor.** In one week I built a Chrome extension, a TypeScript SDK and a Python SDK, mostly in Cursor. I went through a billion tokens in Cursor in the first half of that month.

**Then: Claude Code builds, Cursor polishes.** The heavy lifting moved to Claude Code: backends, SDKs, data pipelines, research, and most of this website. Of the 205 changes in this site's history, 145 were made with Claude Code. For a while I kept Cursor for frontend polish, where I wanted to see each change to spacing or layout and nudge it by hand. That split ran at about 80/20 in Claude Code's favour.

**Now: no editor.** A few months ago I stopped using Cursor. Claude Code, and Codex, which I also use every day, had got good enough at frontend work that I could describe the tweak and look at the result instead of making it by hand. So the subscription went.

That's the pattern worth knowing. The more the agents can do, the less time I spend in the code itself, and the more I spend deciding what to build and checking that it's right.

## Why I'd start a non-programmer on Claude Code

When I started, I couldn't explain what an API was. So I think about this question from that seat.

Cursor assumes you're comfortable looking at code. Its best features, like suggestions as you type and changes shown line by line, help most when you can read what's on screen and judge it.

Claude Code asks something different of you. It asks you to be clear about what you want. You can say "add a contact form that emails me when someone signs up" and it works out which files to touch. It runs the code to see if it works. When something breaks, it reads the error itself.

That doesn't mean you can stop thinking. My one rule, from my Cursor days, still applies to both tools: never accept code you don't understand. With Claude Code, that means asking it to explain what it changed and why, until it makes sense. That's how I learned most of what I know.

## When Cursor is the better pick

- **You already write code** and want speed, not a new way of working. The suggestions as you type are excellent.
- **You want your hands on every line.** Some people think best by editing directly, and Cursor keeps you there.
- **You want to switch models** between tasks without changing tools.

## You can have both

Claude Code has an extension for Cursor. Install it, and you get Cursor's editor with Claude Code working in a panel beside it. That's what I'd suggest if you're a developer moving towards agents: keep the editor you know, and hand more of the work to the agent as you trust it.

On cost, both change their plans often, so check the current [Cursor pricing](https://cursor.com/pricing) and [Claude pricing](https://claude.com/pricing). Cursor has a free tier. Claude Code needs a paid Claude plan or API credits. I wrote up [what Claude Code costs and which plan fits](/writing/claude-code-pricing).

## What I'd do if I were starting today

Start with Claude Code. Pick something small you actually want, like a personal website or a tool that saves you ten minutes a day, and build it by describing it. Ask Claude Code to explain every change.

Only add an editor if you find you want to make changes by hand. You might, and that's fine. I did for a long time, and then I didn't.

If you want a head start, the [starter kit](/kit) has the prompt I'd start with: the agent interviews you, then writes its own notes on how you like to work.

---
title: "How do you build a personal website with Claude Code?"
description: "Design it first, describe it plainly, let Claude Code build it in small pieces and review each one. How I rebuilt 1tx.dev in 13 pull requests."
short: "Design the page first, then describe it to Claude Code one piece at a time and review each piece before it ships. I rebuilt this site that way: 13 pull requests in four weeks, 145 of its 205 changes made with Claude Code, and 64 test files that check it still works."
date: 2026-12-07
category: "AI and building"
---

Design the page first, then describe it to Claude Code one piece at a time, and review each piece before it goes live. Claude Code writes the code, runs it and fixes what breaks. Your job is to know what you want and to check that you got it.

That's how I rebuilt this site. Between 8 November and 4 December 2026 I merged 13 pull requests: a new home page, a writing section, a Library, a starter kit, a live yield-curve tool and a page of odd economic indexes. 145 of the site's 205 changes were made with Claude Code.

## The short version

1. **Design it first.** I draw every page in Paper before anything gets built, and Claude reads the design directly.
2. **Write down what you decided.** One short document per feature: what it does, what it doesn't, what would make it a failure.
3. **Build in small pieces.** One feature per pull request, so each one can be checked and undone on its own.
4. **Review everything.** Read what changed, look at it in the browser, and run the tests.
5. **Ship it.** Vercel puts each merged change live in a few minutes.

## Where it started

The site has existed since March 2024, but until November 2026 it read like a resume: a list of jobs and skills. I wanted somewhere that felt like me, where people could find my writing and the things I make.

So the first thing I did wasn't code. It was deciding what to cut. The Code section, the skills list and the "find me" links all went. What stayed was short: a greeting, what I do, my history, and a way to say hello.

## Design first, in Paper

Every page on this site started as a design in Paper. I try layouts, colours and buttons there until one looks right, then I tell Claude Code to read that design and build it.

This matters more than it sounds. Describing a layout in words is slow and loses detail. When Claude can read the design itself, through Paper's MCP connection, it gets the exact spacing, fonts and colours. I can go from an approved design to a working page in an afternoon.

## Write down the decisions

Before each feature, Claude Code and I write a short design document. It covers what the feature is for, what it won't do, and the decisions I made along the way.

For the yield-curve tool, the rules were strict: live data only, no AI-written text on the page, and every sentence built from a template so the numbers can't be made up. For the Library, it was that only free fonts go in and every note is in my words. Writing these down once means I don't repeat them, and Claude doesn't drift from them halfway through.

## Build in small pieces

Each feature became its own pull request: one bundle of changes I could look at, test and accept or throw away. The redesign was one. The Library was another. A fix for the yield-curve tool's data feed was its own small one.

Claude Code does the building. It breaks a feature into tasks, writes the code, runs the tests, and fixes what fails. I watch, answer questions, and say no when something isn't right.

Some of what came out of this:

- **A sky that follows the weather.** The background is a slow gradient driven by the live weather where I am, with real clouds, rain and lightning when there's a storm.
- **A bookshelf with physics.** In the quiet mode, the books sit on a shelf and move like real ones when you knock them.
- **A Library** of 10 fonts and 32 buttons I like, each with a note on why.
- **A visitor counter** that tells you which visitor you are.
- **[Curve blocks](/curve),** a live tool that reads the US yield curve from the Federal Reserve's FRED data every weekday.
- **[Folk indexes](/indexes),** odd economic indicators like the lipstick index, checked against real data. That one went from design document to live in a single day.

## Review everything

Most of this site was written by an AI. None of it went live without being checked.

There are 64 test files. Some check that each piece of code does what it should. Others open the site in a real browser and click through it like a visitor would. Every pull request was reviewed before I merged it, often by a second AI as well as by me.

My rule is the same one I started with: never accept code you don't understand. I don't read every line. But I can say what each piece does and why it's there.

## What it runs on

You don't need to know any of this to start, but people ask:

- **Next.js and Tailwind** for the site itself.
- **Vercel** to host it. Merged changes usually go live within minutes, automatically.
- **Upstash** for the small bits of stored data, like the visitor count.
- **Resend** to send the starter kit by email.

Claude Code can explain any of them when you ask.

## What I'd tell you if you're starting

Start smaller than you think. One page: who you are, what you do, how to reach you. Get it live. Then add one thing at a time, when you actually want it.

The hard part isn't the code any more. It's knowing what you want the site to say, and what to leave off.

If you've never used Claude Code, start with [how to use it if you can't code](/writing/claude-code-if-you-cant-code). The [starter kit](/kit) has the prompt that writes the notes file telling Claude how you work.

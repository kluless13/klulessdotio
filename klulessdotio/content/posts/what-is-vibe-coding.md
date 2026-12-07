---
title: "What is vibe coding, and when does it break?"
description: "Building software by describing it to an AI without looking closely at the code. Great for small things. Here's where it breaks, and when to stop."
short: "Vibe coding means describing what you want to an AI and judging the result, not the code. It's great for prototypes and small personal tools. It breaks when you can't check whether it's right, when the project outgrows your head, or when other people's data or money is involved."
date: 2026-12-07
category: "AI and building"
---

Vibe coding is building software by describing what you want to an AI and judging the result, not the code. You say what you want, look at what comes back, say what to change, and repeat. You don't read the code closely, and sometimes not at all.

It's brilliant for prototypes and small tools just for you. It breaks when you can't check whether the result is right, when the project grows past what you can hold in your head, or when other people's data or money is involved.

## The short version

- **Where it came from:** Andrej Karpathy coined the term in February 2025. His description was to give in to the vibes and "forget that the code even exists." By the end of 2025 it was Collins Dictionary's Word of the Year.
- **Where it shines:** prototypes, one-off scripts, personal tools, trying an idea before you invest in it.
- **Where it breaks:** anything you can't check, anything big, anything touching security, payments or someone else's data.
- **How I use it:** I vibe-code to find out if an idea is worth building. Then I stop vibing and take control.

## What vibe coding actually looks like

Say you want a page that shows today's weather and whether you need an umbrella. You tell the AI exactly that. It writes the code and runs it. You look at the page and say "make the umbrella answer bigger" or "it's showing yesterday". It fixes it. You never open the code.

For a lot of small things, that's all you need. In early 2025, New York Times journalist Kevin Roose, who isn't a programmer, vibe-coded several small apps and called them "software for one". That's the best version of it: tools that only need to work for you.

## When to let the AI lead, and when to take control

My view has always been that vibe coding isn't "let AI write everything". It's knowing which mode you're in:

- **Let the AI lead** on boilerplate and well-known patterns. A contact form, a settings page, a script to rename files. These have been written a million times. You won't add much by reading every line.
- **Take control** of the architecture and the edge cases. How the pieces fit together, where the data lives, what happens when something unusual comes in. This is where your judgement matters.
- **Collaborate** on debugging and cleanup. Let the AI propose, and make it explain until you agree.

The AI is only as good as your taste. It'll build what you ask for. Whether that was the right thing to ask for is still your job.

## Where it breaks

**When you can't tell if it's right.** If you can't check the result, you're trusting it blind. A weather page is easy to check: you look outside. A tax calculation isn't. When Kevin Roose vibe-coded, one of his apps made up fake reviews for a shop's website.

**When the project outgrows your head.** Small projects stay coherent because you can see all of them. Big ones drift. A study by GitClear of 211 million changed lines of code found that between 2021 and 2024, as AI coding tools spread, duplicated code grew about fourfold and the share of code being tidied up fell from 25% to under 10%. Code piles up faster than anyone cleans it.

**When other people are involved.** Security, payments, personal data. If it goes wrong, someone else pays for it. Critics of vibe coding point at exactly this: nobody is accountable for code nobody read.

**When you're pulling a lever, not building.** This is the one I think about most. A post by @0xaporia described vague prompting as structurally identical to a slot machine: low effort, variable reward. You gesture at something, hit enter and see what comes out. Sometimes it's great, so you keep pulling. That's not building. The same tool that speeds up someone with a clear plan just spins someone without one in circles faster.

## How I actually work

Most of this website was built with Claude Code: 145 of the 205 changes in its history. But it isn't vibe-coded.

The site has 64 files of automated tests. Some check that each piece of code does what it should. Others open the site in a real browser and click through it like a visitor would. Every change gets reviewed before it goes live. That's the "take control" part, and it's what lets me move fast without breaking things people rely on.

Where I do vibe-code is the early stage. When I want to know if an idea works, I describe it and look at what comes back. If it's worth keeping, I slow down, read what was built and add the checks.

My one rule covers the switch: never accept code you don't understand. For a throwaway prototype, "understand" can mean "I know what it does". For anything real, it means I can explain how it works.

## The question nobody asks: should you build it at all?

Vibe coding makes it feel like you can build anything. Mostly, you can. That doesn't mean you should.

Before these tools, I ran out of capability before I ran out of energy. Now it's the other way round. I run out of energy before I run out of capability, every day. That flip means the hard part is choosing what not to build.

A rough sum I did early in 2026: a tool like Notion costs about $10 a month. Building and hosting your own version could cost $50 a month or more, plus your time fixing it, with no mobile app and no one else maintaining it. If you're building a business, the $10 often buys you something more valuable than the tool: time for the work that matters.

## So is vibe coding bad?

No. It's the fastest way to find out if an idea is any good, and it's how a lot of people, me included, got started building at all.

It's bad when you use it for the wrong job. Vibe-code the prototype. Take control of the real thing.

If you're starting out, the [starter kit](/kit) is a no-code way in: five steps, a starting prompt and five real jobs. And if you want to learn as you go, here's [how to make AI teach you instead of doing it for you](/writing/can-you-learn-to-code-with-ai).

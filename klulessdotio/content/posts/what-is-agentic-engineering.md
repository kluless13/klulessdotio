---
title: "What is agentic engineering?"
description: "Agentic engineering is building software by directing AI coding agents while you own the plan, the checks and the result. Here's what that looks like."
short: "Agentic engineering means building software with AI coding agents that write and run the code, while you decide what to build, set the plan, check the work and own the result. It's the disciplined version of vibe coding. You don't need a computer science degree to do it, but you do need to check what gets built."
date: 2026-12-07
category: "AI and building"
---

Agentic engineering is building software by directing AI coding agents: they write the code, run it and fix it, while you decide what to build, set the plan, check the work and own the result. It's the disciplined version of vibe coding.

The term took off in early 2026, after Andrej Karpathy suggested it as a better name for serious work with coding agents. It's also how I learned to build, starting from not being able to code. Here's what it means in practice.

## The short version

- **What it is:** building software with coding agents like Claude Code and Codex, which can write and run code on their own, under your direction.
- **What you do:** decide what to build, write the plan, review what comes back, test it and own the result.
- **How it differs from vibe coding:** vibe coding means not looking closely at the code. Agentic engineering means you check everything that ships.
- **Who it's for:** anyone who can describe what they want clearly and is willing to check the result. A computer science degree helps, but it isn't the entry ticket.
- **The core habit:** plan, direct, check. Every time.

## Where the term came from

Karpathy coined "vibe coding" in February 2025, for building by describing what you want to an AI and not really looking at the code. It caught on fast, and so did its reputation for producing things nobody could maintain.

By early 2026 people building seriously with agents wanted a different name for what they were doing. Addy Osmani [wrote in February 2026](https://addyosmani.com/blog/agentic-engineering/) that Karpathy had suggested "agentic engineering" that week, and the term spread from there. Simon Willison's [guide to it](https://simonwillison.net/guides/agentic-engineering-patterns/what-is-agentic-engineering/) defines it simply: developing software with the help of coding agents.

The two halves of the name each do a job:

- **Agentic:** the agent does the typing. It reads your project, writes changes, runs them, reads the errors and tries again, in a loop, until the goal is met.
- **Engineering:** you bring the discipline. Osmani puts the split in one line: "AI does the implementation, human owns the architecture, quality, and correctness."

## What makes an agent different from a chatbot

A chatbot gives you code to copy. An agent runs it.

That's the whole shift. Willison calls code execution the defining capability: without it, anything an AI writes is a guess you have to test yourself. With it, the agent can try something, see it fail, and fix it before you ever look. You stop being the person who pastes code and reports errors back, and start being the person who decides whether the finished thing is right.

## What it looks like in practice

Here's how this website gets built. Of its 205 changes so far, 145 were made with Claude Code, including 13 pull requests in four weeks.

**1. Plan before anything gets built.** For bigger features I write a plan first, with Claude's help: what the feature is for, what it must not do, and the tasks in order. Four of those plans had 38 tasks between them. Skipping the plan is where agent projects go off the rails, because the agent fills every gap with its own guess.

**2. Direct one task at a time.** Each task goes to the agent with the plan, the files it needs and what done looks like. Small, clear tasks come back right far more often than big vague ones.

**3. Check with tests.** The site has 64 test files. An agent with good tests can keep going until they pass. An agent without them will tell you it's done when it isn't.

**4. Review with a second agent.** When one agent builds a feature, the other reviews it. If Claude Code built it, Codex looks for what's wrong, and the other way round. ([How that works.](/writing/claude-code-vs-codex))

**5. Decide yourself.** Nothing goes live until I've looked at it and understood what changed. If I can't explain it, I ask the agent to explain it until I can.

None of these steps involves me typing code. All of them involve me thinking.

## Agentic engineering vs vibe coding

| | Vibe coding | Agentic engineering |
|---|---|---|
| **The plan** | Start typing and see | Written down first |
| **The code** | Not really read | Reviewed before it ships |
| **Checking** | Does it look right? | Tests, a second reviewer, you |
| **Good for** | Prototypes, tools just for you | Anything other people use |
| **When it breaks** | When you can't tell if it's right | When you skip the checks |

Vibe coding isn't wrong. It's how most people start, and it's fine for a weekend project. ([When vibe coding breaks.](/writing/what-is-vibe-coding)) Agentic engineering is what you move to when the thing you're building has to keep working.

## My take: it's about the builder, not just the method

Most definitions describe a practice for professional developers. I think the bigger story is who it lets in.

I started teaching myself to code around Christmas 2022, when ChatGPT came out, and I didn't take the traditional path into software. I learned by building: pick something I don't know how to do, ask the agent, break things, read the errors, and keep going until it works. That loop has taken me from nothing to shipping SDKs, a Chrome extension, data pipelines and this site.

So when I say agentic engineer, I mean a kind of person as much as a method:

- **You learn just enough to ship,** not everything first. The agent fills in the rest, and you learn the parts that matter by checking its work.
- **You care about the outcome.** A working thing someone uses beats a perfect plan nobody built.
- **You own the result.** The agent can write it, but you're the one who says it's right.

That last part is what separates it from luck. Shipping is the proof, not the credential.

## What it doesn't mean

- **It doesn't mean you can stop thinking.** The thinking moves from typing to planning and judging, and there's more of it, not less.
- **It doesn't mean trusting the agent.** Agents are confident when they're wrong. Your job is to check.
- **It doesn't mean any agent will do.** The tools matter. Claude Code and Codex are the two I use daily, for different strengths.

## How to start

Pick one small thing you actually want, like a personal website or a tool that saves you ten minutes a day. Install a coding agent. Before you ask it to build anything, write three lines: what it's for, what done looks like, and how you'll check. Then build it with the agent, and don't accept anything you can't explain.

That's agentic engineering at its smallest. The rest is doing it again, bigger.

The [starter kit](/kit) has the prompt I'd start with: the agent interviews you, then writes its own notes on how you like to work.

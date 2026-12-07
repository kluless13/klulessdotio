---
title: "Why do AI agents still fail?"
description: "Mostly not because the model is weak, but because of the loop around it: no memory, no check against reality, and small errors that add up over many steps."
short: "AI agents mostly fail because of the loop around the model, not the model itself. They forget between sessions, rarely check their answers against reality, don't notice when the world changes, smooth over disagreement, and small errors compound over long tasks: 95% right per step is only about 36% right over 20 steps. Coding agents fail less because tests give them a real check."
date: 2026-12-07
category: "AI and building"
---

Mostly not because the model is weak. They fail because of the loop around the model: they forget between sessions, rarely check their answers against reality, don't notice when the world changes, and let small errors pile up over long tasks.

The last one is simple maths. If an agent gets each step right 95% of the time, a 20-step task comes out right only about 36% of the time. Models keep getting better at each step. The loop is where most of the remaining failure lives.

I use agents every day, and this website is mostly built with them. Here's where they still go wrong, and what I do about it.

## The short version

- **No memory.** Each session starts close to zero unless you give it notes to read.
- **No check against reality.** Most agents never find out whether their answer was right.
- **Stale answers.** An answer from Monday looks just as confident on Friday.
- **Nothing watching.** Between your prompts, most agents do nothing.
- **Disagreement smoothed over.** You get a balanced paragraph instead of "these two sources conflict".
- **One model's blind spots.** Whatever one model gets wrong, the whole system gets wrong.
- **Errors that compound.** Long tasks drift, step by step.

Coding agents are the exception that proves the point: they run tests, read the error and try again. That's a real check against reality, and it's a big part of why they've improved so fast.

## AI agents vs agentic AI

The terms get used loosely, so here's a plain version.

**An AI agent** is a model that works in a loop: it decides what to do, uses tools like search, files or code, looks at the result and decides the next step. Anthropic's definition separates agents, "systems where LLMs dynamically direct their own processes and tool usage", from workflows, where the steps are fixed in code. ([Building effective agents.](https://www.anthropic.com/research/building-effective-agents))

**Agentic AI** usually means the broader idea: AI that acts with some independence, often several agents working together on a bigger goal.

For this question, the difference doesn't matter much. The failures below apply to one agent and get worse with several.

## The seven failures

### 1. It forgets

Most agents start each session with no memory of the last one. You explain your project again, your preferences again, what you tried last week again.

This has improved. Many tools now read instruction files or keep their own notes between sessions. Claude Code keeps 13 short notes about this website. But the memory is only as good as what's in it, which leads to the next problem.

**What I do:** keep a short file about who I am and how I work, and one for each project, and make the agent read them first. ([How to give Claude a memory of who you are.](/writing/give-claude-a-memory-of-you))

### 2. It doesn't check whether it was right

An agent can tell you something false in the same tone as something true. People call that hallucination. I think the clearer way to say it is that nothing in the loop compares the answer with reality.

Coding agents get this partly fixed for free: if the tests fail, they know. Most other agents have no test. A research summary, a market analysis or a blog draft goes out with no check unless you add one.

**What I do:** make every claim carry its source. In this site's drafts, anything without a source gets cut or turned into a question for me.

### 3. Its answers go stale

Notes that were true last month are now quietly wrong, and the agent trusts them anyway. One of my older notes said I'd been building with AI for "two years". It was true when I wrote it. An agent drafting a post picked it up as current, and I had to correct it.

**What I do:** date things. When I couldn't get an agent to reach the Polymarket and Kalshi documentation for a post, the post now says its API details are "as of December 2025" instead of pretending to be current.

### 4. Nothing watches between prompts

The world changes, and the agent waits until you type. Some tools can now run on a schedule, but most agents still only act when asked, which means they can't tell you that yesterday's answer has stopped being true.

**What helps:** for anything that depends on live data, rerun it instead of trusting an old answer.

### 5. It smooths over disagreement

When two sources conflict, an agent tends to write "on the one hand, on the other" and commit to nothing. But the disagreement is the useful part: that's exactly where the uncertainty is.

**What helps:** ask directly. "Where do your sources disagree, and which would you trust?"

### 6. One model, one set of blind spots

If one model does all the work, its mistakes become the system's mistakes. It will also review its own work kindly.

**What I do:** use a second model as reviewer. I use Claude Code and Codex, and whichever didn't build a feature reviews it.

### 7. Small errors compound

Over a long task, each small mistake becomes the starting point for the next step. That's the 95% to 36% problem. Long sessions also fill the agent's working memory, and it gets worse at keeping track of what matters. ([What context engineering is.](/writing/what-is-context-engineering))

**What I do:** keep tasks short, write the plan down so the agent can come back to it, and check the work at each stage, not just at the end.

## They're one problem, not seven

These failures feed each other. An agent that can't remember can't learn from a mistake. One that never checks against reality can't know its answer went stale. The common thread is an open loop: an answer goes out and nothing comes back.

The fixes above all close a piece of that loop by hand. A fully closed loop, where the system checks its own past answers against what happened and learns from the gap, is what I think the next good agents will be built around.

## So should you use agents?

Yes. I build with them every day. Just treat them like a fast, capable new colleague who forgets everything overnight and never double-checks: give them notes, give them a way to check their work, and read what they hand you.

The starter kit has the setup I use.

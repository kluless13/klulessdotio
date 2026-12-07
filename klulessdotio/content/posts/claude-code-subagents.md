---
title: "What are Claude Code subagents, and when do they help?"
description: "A subagent is a separate Claude that does one job in its own context and reports back. When they help, when they waste tokens, and how I use them."
short: "A subagent is a helper Claude starts for one job, with its own context, and only the summary comes back. Use them for work that can run in parallel, for jobs that produce lots of output, and for review by something that didn't write the code. Don't use them to get a better answer: it's the same model."
date: 2026-12-07
category: "AI and building"
---

A subagent is a separate Claude that Claude Code starts for one job. It works in its own context, with its own tools, and only a short summary comes back to your main conversation. Claude starts them on its own when a task suits one, and you can define your own.

They help in three situations: work that can run in parallel, jobs that produce lots of output you don't need to see, and reviews by something that didn't write the code. What they don't do is make an answer smarter. As Anthropic's docs put it, handing a task to a subagent ["doesn't make the answer any better"](https://code.claude.com/docs/en/best-practices). It's the same model, and it costs extra tokens.

## The short version

- **What it is:** a helper Claude with a fresh context and a single job. It reports back a summary.
- **Built in:** Explore searches your project, Plan researches before a plan, and forks copy your whole conversation to try something on the side.
- **Use one for:** parallel work, noisy output like test runs and wide searches, and independent review.
- **Don't use one for:** quick changes, back-and-forth work, or hoping for a better answer.
- **Make your own:** a short file in `~/.claude/agents/` with a name, a description and the tools it's allowed.

## What happens when Claude uses one

Say you ask Claude to find every place your site sends email. Instead of reading dozens of files in your conversation, Claude hands the search to Explore, a built-in subagent that can read but not edit. Explore reads what it needs, in its own context, and comes back with a short list. Your conversation only sees the list.

That's the whole trick. The subagent's work, all the files it opened and commands it ran, stays out of your main conversation. You get the result without the clutter.

Most of the time you don't ask for this. Claude decides, and subagents run in the background by default, so you can keep talking while they work.

## The three times they earn their cost

**Parallel work.** Independent pieces of a job can run at the same time. Researching three options side by side, or searching three parts of a project at once, finishes sooner than doing them one after another, and the results come back to one conversation.

**Noisy output.** A full test run or a search across a big project produces pages of output. You want the three failing tests, not the four hundred passing ones. A subagent reads the noise and hands back the signal.

**Fresh eyes.** A subagent that didn't write the code hasn't seen the reasoning behind it, so it reads what's actually there. This is the one I rely on most.

## How I used them to build this site

Two of the biggest features on this site, the Library and the starter kit, were built one task at a time, with two fresh subagents per task.

For each task:

1. A fresh implementer subagent got only that task's instructions, built it, ran the tests and wrote a short report.
2. A fresh reviewer subagent got the task, the report and the changes, and checked two things: does it do what the plan said, and is the code any good.
3. If the reviewer found problems, the implementer fixed them and the reviewer checked again.
4. The main session kept a running log of what was done, so nothing got built twice.

The main conversation never filled up with code. It just coordinated: dispatch, read the report, dispatch the reviewer, move on.

It isn't always the right call, though. The folk indexes page was built in the main session instead. For smaller work with lots of back-and-forth, subagents mostly add overhead, because every round trip means explaining the context again.

## Where they don't help

From Anthropic's docs and my own use:

- **Quick, targeted changes.** Starting a subagent takes longer than just doing it.
- **Work with lots of back-and-forth.** A fresh subagent has to rebuild context your conversation already has.
- **Getting a better answer.** Same model, same task, same quality, more tokens.
- **Too many at once.** Every result comes back into your conversation, and every subagent spends its own tokens while it runs.

## Make your own

A custom subagent is one Markdown file. This is the reviewer I'd start with, saved as `~/.claude/agents/reviewer.md`:

```markdown
---
name: reviewer
description: Reviews changed files against the plan they were built from. Use after a feature is built, before it ships.
tools: Read, Grep, Glob
---

You're reviewing code you didn't write. Check that every requirement in the plan is
built and tested. Report only problems that affect whether it works. Skip style.
```

The `tools` line is the important part. This reviewer can read but can't edit, and Claude Code enforces that, so it can't quietly fix things instead of reporting them.

You don't have to write the file yourself. Ask Claude: "Create a read-only reviewer subagent in ~/.claude/agents that checks changes against the plan." Then read what it wrote. I have nine installed, from a planner to a security reviewer, and the reviewers are the ones that earn their keep.

## Subagents or separate sessions?

A subagent is for a job that finishes inside your current task and reports back. For work that should keep running on its own, like a research project that takes an afternoon, start a separate session instead. While I wrote these posts, a separate session was measuring how AI tools talk about a company I work with. Different job, different session, and neither cluttered the other.

## Where to start

You don't need to do anything to start: Claude already uses Explore and forks on its own. The first one worth adding yourself is a read-only reviewer. Use it after every feature, before anything ships.

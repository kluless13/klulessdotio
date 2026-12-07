---
title: "What is context engineering?"
description: "Context engineering is choosing what an AI sees before it answers: the instructions, files, notes and tools. Here's how I do it every day."
short: "Context engineering is deciding what information an AI has in front of it when it works: instructions, files, memory, tools and history. Prompts are one small part. The aim is the smallest set of the right information, because more context isn't better. I do it with an identity file, recent notes, project instructions and tools that load only when needed."
date: 2026-12-07
category: "AI and building"
---

Context engineering is deciding what an AI has in front of it when it works: the instructions, the files, the notes, the tools and the conversation so far. The prompt you type is only one part of it.

The aim isn't to give the AI as much as possible. It's to give it the smallest set of the right information. I do this every day with an identity file, my recent notes, a project instructions file and tools that load only when they're needed.

## The short version

- **Context** is everything the AI can see when it answers, not just your message.
- **Prompt engineering** is about the words you type. **Context engineering** is about everything else that comes with them.
- **More isn't better.** Past a point, extra information makes the AI worse at finding what matters.
- **The job:** put the right things in, keep the wrong things out, and load the rest only when it's needed.
- **You can start today** with one file that says who you are and what you're working on.

## Where the term came from

For a few years, getting good results from AI was called prompt engineering: finding the right words. As AI tools started doing longer jobs on their own, reading files, calling tools and running for hours, the words you typed became a small part of what the model was working with.

Anthropic's engineering team [defines context engineering](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents) as the strategies for curating and keeping the best set of information in front of the model while it works. Their guiding rule is to find "the smallest possible set of high-signal tokens" for the job.

## Why more context makes things worse

It sounds backwards. Surely an AI that knows more does better?

Not quite. Anthropic describes something called context rot: as the amount of text in front of a model grows, its ability to recall any one piece of it drops. Every model has what they call an attention budget, and every extra page spends some of it.

So pasting your whole life into a chat isn't context engineering. It's a junk drawer. The skill is choosing.

## What goes into the context

When I ask Claude Code to do something, it has some or all of these in front of it:

- **Instructions:** a file in the project that says how this project works and how I like to work. ([What goes in a CLAUDE.md file.](/writing/what-goes-in-claude-md))
- **Who I am:** a short identity file, so I don't explain myself every time.
- **What's happening now:** my notes from the last few days.
- **Memory:** short notes the agent keeps between sessions about decisions and preferences. Claude Code has 13 of them for this website.
- **The files:** whatever part of the project the task touches, read when needed, not all at once.
- **Tools:** connections to other apps, like my calendar or design files. ([What MCP is.](/writing/what-is-mcp))
- **The conversation so far,** which grows with every message.

Context engineering is managing that list.

## How I do it

**1. An identity file, loaded first.** My notes live in Obsidian. A skill tells Claude to read one file first: who I am, what I'm building, how I think and how I write. That replaces the explaining I used to do at the start of every chat.

**2. Recent notes, not all notes.** After the identity file, it reads my daily notes from the last few days. That's what I've been thinking about lately. It doesn't read the hundreds of older notes unless a topic comes up, and then it searches for the two or three that match.

**3. Project instructions that stay short.** Each project has an instructions file the agent reads every time. Anthropic's advice is to keep it under 200 lines, because longer files get followed less reliably.

**4. Load things just in time.** Tools, skills and files load when the task needs them, not up front. Anthropic calls this the just-in-time approach: the agent keeps a pointer, like a file name, and reads the thing itself only when it's relevant.

**5. Write the plan down.** For bigger work, the plan goes in a file, and progress goes in another file as tasks finish. When a long session runs out of room, the agent summarises the conversation and carries on. The written plan means nothing important lives only in the conversation. This post's own drafting session was summarised partway through, and the work carried on from the notes.

**6. Send noisy work elsewhere.** A big search through many files fills the context with things the main task doesn't need. A separate agent can do the search and hand back only the answer. ([When subagents help.](/writing/claude-code-subagents))

## Context engineering vs prompt engineering

| | Prompt engineering | Context engineering |
|---|---|---|
| **Focus** | The words you type | Everything the AI sees |
| **When it matters** | One question, one answer | Long jobs, many steps |
| **The skill** | Saying it well | Choosing what to include |
| **Typical fix** | Rephrase the question | Add the missing file, remove the noise |

Prompting still matters. It's just one part of the bigger job.

## Signs your context needs work

- **You explain the same things in every chat.** Write them down once.
- **The AI forgets a rule halfway through a long session.** The conversation got too long. Start fresh, or move the rule into the instructions file.
- **It answers confidently from old information.** Something in its context is out of date. Find it and fix it.
- **It ignores half your instructions.** There are too many of them. Cut to the ones that change what it does.

## Where to start

Write one file. Call it something like about-me. Put in who you are, what you're working on this month and three things you always want the AI to do or avoid. Keep it under a page. Give it to the AI at the start of your next conversation and see what changes.

That's context engineering at its smallest. The rest is deciding what else earns a place.

The [starter kit](/kit) has the interview prompt that writes your instructions file for you.

---
title: "What are the Claude Code best practices that actually matter?"
description: "Tell it what it can't see, give it a check to run, plan before it builds, and never accept code you don't understand. Nine habits that matter."
short: "Tell Claude what it can't see from the code, give it a test it can run, make it plan before it builds, and review everything before it ships. Keep your notes file short, put repeated procedures in skills, and never accept code you don't understand."
date: 2026-12-07
category: "AI and building"
---

Tell Claude what it can't see, give it a check it can run, make it plan before it builds, and review everything before it ships. Most bad sessions come from skipping one of those four.

That's also roughly how Anthropic puts it in its own [best practices guide](https://code.claude.com/docs/en/best-practices): when a session goes wrong, it's almost always missing information, missing a check, or missing a rule. Here are the nine habits I actually use, from building this site (145 of its 205 changes were made with Claude Code) and from using it every day at work.

## The short version

1. Tell it what it can't see.
2. Brief it like a colleague: what it's looking at, what things mean, what you want back.
3. Make it plan before it builds.
4. Give it a check it can run.
5. Never accept code you don't understand.
6. Keep the notes file short.
7. Put repeated procedures in skills.
8. Have something that didn't write the code review it.
9. Let it run longer as you trust it more.

## 1. Tell it what it can't see

Claude can read every file in your project. It can't read your head. Who the site is for, which design you approved, the deploy step that only you know about, the thing that must never be touched: none of that is in the code.

When Claude builds something that isn't what you pictured, this is almost always why. The fix is to say it, and if it's something you'll need to say again, put it in the notes file.

## 2. Brief it like a capable colleague

"Check this and fix the issues" is a real request I've seen. Claude gets there eventually, by trial and error. Three things make it right the first time:

- **What it's looking at.** "This sheet has the calculations. This document explains them."
- **What things mean.** "Each tab is a version. The newest is correct."
- **What you want back.** "List every mismatch. Don't change anything yet."

It's what you'd tell a new colleague on their first day. Nobody starts out knowing to do this, engineers included.

## 3. Plan before it builds

The most expensive mistake is Claude building the wrong thing well. Two phrases prevent most of it:

- **"Recon only please."** Look around and report back, without changing anything.
- **"Align with me first before making changes."** Show me the plan and wait.

The big features on this site each started with a written plan: what it does, what it won't do, and what would make it a failure. Four of those plans had 38 tasks between them. Reading a plan takes minutes. Undoing a wrong build takes hours.

## 4. Give it a check it can run

Claude stops when the work looks done. If it has nothing that says pass or fail, "looks done" is all it has, and you become the test.

So give it something to run. This site has 64 test files: some check each piece of code, others open the site in a real browser and click through it. "Run the tests and keep going until they pass" turns Claude from something that writes code into something that finishes work. And ask for the evidence, not the claim: the command it ran and what came back.

## 5. Never accept code you don't understand

My one rule since the start. You don't have to read every line. You do have to be able to say what each piece does and why it's there.

When you don't understand something, ask. "What did you just change, and why?" "What would break if I deleted this?" It's the habit that turns building with an AI into learning, and it's what stops a project from turning into something nobody can fix.

## 6. Keep the notes file short

CLAUDE.md is read at the start of every session, so every line costs something every time. Anthropic suggests staying under 200 lines. Put in what you'd otherwise repeat: the commands, the conventions, your standing rules. Leave out what the code already says.

I've never written one by hand. I have Claude interview me and write it, then I fix what's wrong. [More on that here.](/writing/what-goes-in-claude-md)

## 7. Put repeated procedures in skills

If you paste the same instructions twice, they want to be a skill: a written procedure Claude loads only when the task comes up. Mine connect Claude to my notes and help me structure writing. The notes file is for facts. Skills are for "how to do X". [How to write one.](/writing/claude-skills)

## 8. Have something that didn't write the code review it

The agent that built a feature is the worst one to check it. It knows what it meant, so it reads that instead of what's there.

I use a second agent for this: if Claude Code built a feature, Codex reviews it, and the other way round. [Here's how that works.](/writing/claude-code-vs-codex) Claude Code's own review command does a lighter version of the same thing, in a fresh context that never saw the conversation.

## 9. Let it run longer as you trust it more

Start on a short leash: approve each step, watch what it does. As you learn where it's reliable, loosen it. These days I mostly work in auto mode, where Claude runs without asking and safety checks run in the background. That's only comfortable because of habits 3, 4 and 8.

For anything that must never happen, like deleting a database or pushing straight to the live site, don't rely on a note. Use a permission rule or a hook, which Claude Code enforces whatever Claude decides.

## Advice you can drop

Anthropic keeps a list of old advice that newer models made unnecessary. Three from it worth knowing, and two of my own:

- **Shouting.** IMPORTANT and ALL CAPS in instructions used to help. Now a plain line works, and shouting makes Claude over-apply the rule.
- **"Think hard" and other magic words.** They're ordinary text now. How hard Claude thinks is a setting, called effort.
- **Describing your folders in the notes file.** Claude reads the project itself. Only write down what isn't in it.
- **Describing designs in words.** I design in Paper and let Claude read the design directly through MCP. [How to connect your tools.](/writing/claude-code-mcp)
- **Repeating myself.** If I've said it twice, it goes in the notes or a skill.

## Where to start

Don't adopt all nine at once. Start with 3 and 5: plan first, and understand what you accept. They prevent the most damage. Add a check to run on your next project, and a reviewer once you're shipping things other people rely on.

The [starter kit](/kit) covers the first few of these for people who've never used an agent before.

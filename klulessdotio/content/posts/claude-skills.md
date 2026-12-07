---
title: "What are Claude skills, and how do you write one?"
description: "A skill is a written procedure Claude pulls out when a task needs it. How skills differ from CLAUDE.md, the ones I use, and how to write your first."
short: "A skill is a folder with a SKILL.md file: a short description of when to use it, and the steps to follow. Claude loads it only when the task comes up, or when you type its name. Write one whenever you catch yourself pasting the same instructions twice."
date: 2026-12-07
category: "AI and building"
---

A skill is a folder with one file in it, `SKILL.md`. The file says when to use the skill and what steps to follow. Claude keeps a short list of your skills, and when a task matches one, it loads the full instructions and follows them. You can also call one directly by typing its name, like `/my-voice`.

Write a skill whenever you catch yourself pasting the same instructions into a chat for the second time.

## The short version

- **What it is:** a written procedure, like a recipe card, that Claude pulls out when the task comes up.
- **What's in it:** a description (when to use it) and the instructions (what to do).
- **Where it lives:** `~/.claude/skills/<name>/SKILL.md` for skills you want everywhere, or `.claude/skills/` inside one project.
- **Why it's cheap:** Claude only reads the full skill when it's used, so a long skill costs almost nothing until you need it.
- **How to start:** write one for the thing you explain to Claude most often.

## Why I started writing them

I kept explaining the same things. How I write. Where my notes live. How to structure a post. Every new conversation, I'd paste the same paragraph and hope I'd remembered all of it.

A skill fixes that. I write the procedure once, carefully, and Claude follows it every time the task comes up. My instructions got better too, because I was writing them once properly instead of typing them in a hurry.

I now have a handful of my own, and two of them are public in my [claude-skills repo](https://github.com/kluless13/claude-skills).

## Skills vs CLAUDE.md

People mix these up, so here's the difference.

**CLAUDE.md is for facts.** It's loaded at the start of every session: what the project is, how it's set up, rules that always apply.

**A skill is for procedures.** It's loaded only when it's needed: how to write a post, how to review a design, how to save a thought to your notes.

A good test: if a section of your CLAUDE.md has turned into a step-by-step process, it probably wants to be a skill.

## The skills I use

**obsidian-brain.** The one I use most. It connects Claude to my Obsidian vault. I built it in January 2026, before Obsidian had an official plug-in for Claude and about three months before Andrej Karpathy's post on LLM knowledge bases made the idea popular. Back then the only way in was the Local REST API plugin, so that's what it runs on. It says: at the start of real work, read my identity note and my recent daily notes; when I say "save this thought", add it to today's note under Ideas. It turns my vault into memory Claude can use.

**articulation.** The other one I lean on. It's a framework for explaining ideas clearly, based on Dan Koe's methods. It picks a structure depending on the job: a short problem-and-solution story for a quick post, a top-down argument for a recommendation, or connecting ideas across fields for long pieces. It triggers when I ask Claude to help me write a post or prepare for a talk.

**dan-koe.** A bigger one: a main skill that routes to 11 smaller skills, each covering one of his frameworks, like focus, one-person businesses and using AI well. It's a good example of a skill that's really a small library.

## How to write your first skill

Here's a real example, built from my own writing rules. It makes Claude write in my voice.

1. Make a folder for it:

```shell
mkdir -p ~/.claude/skills/my-voice
```

2. Save this as `~/.claude/skills/my-voice/SKILL.md`:

```markdown
---
name: my-voice
description: Writes and edits posts in my voice. Use when drafting a post, thread or newsletter, or when asked to make something sound like me.
---

# Writing in my voice

- Story first, then the data that proves it.
- Short sentences. Simple words. Explain anything technical.
- Say "here's what I found", not "studies show".
- Be honest about limits. Never overstate a claim.
- No em dashes. No hype words.
- End with one clear takeaway.

Before returning a draft, check it against every line above and fix what fails.
```

3. Try it. Start a new session and ask Claude to write a short post about something you did this week. Or type `/my-voice` to call it directly.

That's a working skill. Swap my rules for yours.

If you'd rather not write it by hand, describe what you want and ask Claude to write the skill for you. Then read it and edit it until it says what you mean.

## What makes a skill work

**The description does the triggering.** Claude decides whether to load a skill from its description alone, so put the main use first. If a skill never fires, the description is almost always the problem. If it fires too often, the description is too broad.

**Write instructions like a checklist, not an essay.** Short, specific lines Claude can check its work against.

**Add a final check.** A line like "before returning, check every rule above" catches a lot.

**Keep one job per skill.** If a skill does five things, split it. The dan-koe skill works because the main file only routes, and each smaller skill does one thing.

## Do skills only work in Claude Code?

No. Claude Code skills follow Agent Skills, an open standard that other AI tools support too. A well-written `SKILL.md` is portable: the same folder can travel with you between tools.

## Where to go from here

Pick the one thing you explain to Claude most often. Write it down as a skill tonight. Next time the task comes up, notice that you didn't have to explain it.

Skills work best on top of good notes about you. The [starter kit](/kit) has a prompt that interviews you and writes those notes for you, so every session starts knowing how you work. Add skills once that's in place.

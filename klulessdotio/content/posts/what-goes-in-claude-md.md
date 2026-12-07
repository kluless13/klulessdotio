---
title: "What should go in a CLAUDE.md file?"
description: "What you'd otherwise explain every session: who you are, how the project works, your rules. Under 200 lines, and let Claude interview you for it."
short: "Put in what you'd otherwise repeat every session: what the project is, the commands it uses, and rules like \"ask before changing files\". Keep it short and specific. The easiest way to write one is to have Claude interview you and write it for you."
date: 2026-12-07
category: "AI and building"
---

Whatever you'd otherwise explain again at the start of every session: what the project is, how to run it, and your standing rules, like "ask before changing my files". Claude Code reads CLAUDE.md at the start of every session, so anything in it is something you never have to repeat.

Keep it short. Anthropic's own guidance is to stay under 200 lines, because longer files cost more and get followed less. And you don't have to write it yourself. I never have.

## The short version

- **What it is:** a plain text file called `CLAUDE.md` in your project folder. Claude reads it at the start of every session.
- **What goes in:** what the project is, the commands to build and test it, how things are organised, and rules that always apply.
- **What stays out:** step-by-step procedures (make those [skills](/writing/claude-skills)), anything Claude can see by reading the code, and anything secret.
- **How long:** under 200 lines. Shorter is better.
- **How to write it:** have Claude interview you and write it, or type `/init` and let Claude draft one from your code.

## When to add something

Anthropic's docs give the best test I've seen. Add a line when:

- Claude makes the same mistake twice
- you type the same correction you typed last session
- a review catches something Claude should have known
- a new teammate would need the same context

That's it. CLAUDE.md isn't a manual. It's the list of things you got tired of saying.

## What a good one looks like

Specific beats general, every time. Claude can check "run `npm test` before you finish" but not "make sure it works". A small one for a website project might be:

```markdown
# My bakery website

A one-page site for my home bakery. Customers are local, mostly on phones.

## Commands
- npm run dev: start it locally
- npm test: run the tests; run them before you say you're done

## How I work
- Ask me clarifying questions before you guess.
- Align with me before changing files; show me the plan first.
- When I say "recon only", look and report back without changing anything.
- Plain words in anything a customer reads. No jargon.
```

Twenty lines. Every one of them is something Claude would otherwise get wrong or ask about.

## What to leave out

**Procedures.** "How to publish a post" is ten steps that matter once a week. Put it in a skill, which Claude only loads when the task comes up. CLAUDE.md is loaded every time, so every line in it costs something in every session.

**Things the code already says.** Claude reads your files. You don't need to describe every folder.

**Secrets.** No passwords or keys. If the project is shared, so is the file.

**Rules that contradict each other.** If two lines disagree, Claude may pick either one. Read the file now and then and cut what's stale.

That last one bites. The personal rules I collected over the year still name a model that's long been replaced as the best one for coding. Nothing broke, but it's exactly the kind of line that quietly goes wrong.

## Where the file lives

There's more than one place, and they stack:

- **`CLAUDE.md` in the project folder.** For this project. Share it with anyone else who works on it.
- **`~/.claude/CLAUDE.md` in your home folder.** For you, in every project. Good for how you like to work.
- **`CLAUDE.local.md` in the project folder.** For you, in this project only. Keep it out of version control.

Claude reads all of them, from the most general down to the folder you're in. If a file is getting long, you can split it into topics under `.claude/rules/`, or pull other files in with a line like `@docs/style.md`.

## Don't write it yourself

I've never written a CLAUDE.md by hand. Here's what I do instead.

**For an existing project,** type `/init`. Claude reads the code and drafts a CLAUDE.md with the commands and conventions it finds. Then you add the things it couldn't know: who it's for, and how you like to work.

**For anything else,** have Claude interview you. This is the prompt from my starter kit:

```
I'd like you to work with me as a capable assistant. Before we do anything else, interview me, one question at a time, so you understand:

1. What I do for work, and who it's for.
2. The tools and files I use most.
3. The repetitive jobs that take up my week.
4. How I like to work with people: how much detail I want, and how often you should check in.

When we're done, write what you learned into a file called AGENTS.md in this folder, as instructions for yourself. Include these standing rules:
- Ask me clarifying questions before you guess.
- Align with me before making changes to my files.
- When I say "recon only", look and report back without changing anything.

Then create a file called CLAUDE.md that contains only this line: @AGENTS.md
That way Claude and ChatGPT read the same notes.

Show me AGENTS.md before you save it. From then on, whenever you learn something useful about how I work, suggest adding it to AGENTS.md, and only add it if I agree.
```

The trick at the end is worth knowing. AGENTS.md is the file other agents, like Codex, read. Putting your notes there and making CLAUDE.md a one-line pointer to it means both agents read the same notes, and you only keep one file up to date.

## CLAUDE.md is half of it

Claude Code also keeps its own notes as it works, called auto memory. On this site's project it has saved 13 of them: what I decided about the design, how the hosting is set up, what's still left to do. I didn't write those either. I just said "remember that" when something mattered.

So the split is: CLAUDE.md for the rules you choose, memory for the facts that pile up as you go. Together they mean every session starts where the last one left off.

## Where to start

Paste the interview prompt into a new session tonight. Answer the questions honestly. Read what it writes, fix anything that's wrong, and save it.

Then use it for a week. Every time you catch yourself repeating something, say "add that to my notes".

The [starter kit](/kit) has this prompt and the rest of the setup, written for people who've never opened a terminal.

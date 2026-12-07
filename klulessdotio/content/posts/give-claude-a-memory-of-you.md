---
title: "How do you give Claude a memory of who you are?"
description: "Write one identity file, keep short daily notes, and have Claude read both at the start. Here's the template I use and where to put it."
short: "Write a one-page identity file: who you are, what you're building, what you believe, how you work and how you write. Keep short daily notes. Then make Claude read the identity file and your last few days of notes at the start of every conversation, through a Project, an instructions file or a skill. It stops starting from zero."
date: 2026-12-07
category: "AI and building"
---

Write a one-page identity file, keep short daily notes, and have Claude read both at the start of every conversation. That's the whole trick. Claude doesn't need to remember you if it can read about you in ten seconds.

Without it, every conversation starts from zero. You explain your project again, your goals again, how you like things done again. I described it once as working with "a brilliant colleague with amnesia". Here's the setup that fixed it for me, with the template.

## The short version

- **One identity file:** who you are, what you're building, what you believe, how you work and how you write. One page.
- **Short daily notes:** what you did, what you're thinking about, what changed.
- **Load both at the start:** the identity file every time, plus the last few days of notes.
- **Where to put it:** a Project in the Claude app, an instructions file in Claude Code, or a skill.
- **Keep it current.** An out-of-date file is worse than none, because Claude will trust it.

## Why a file beats memory

AI tools are adding memory features, and they help. But a file you write has three advantages:

- **You control it.** You decide what's in it, and you can read exactly what Claude knows about you.
- **It travels.** The same file works in Claude, ChatGPT or any other tool. You're not locked into one app's idea of you.
- **It's deliberate.** Automatic memory picks up whatever came up in conversation. A file holds what you decided matters.

I use both. Claude Code keeps its own short notes between sessions, 13 of them for this website, about decisions and preferences. The identity file is the part I write myself.

## What goes in the identity file

Here's the shortened version of the template I use. Answer each part honestly. It's for you and the AI, not for an audience.

**1. The one-line truth.** One sentence on who you are and what you're trying to do.

**2. What you do and what you're building.** Plainly. Your job, your projects, this month's focus.

**3. What you believe.** Three to five convictions that shape how you work. These are what make advice fit you instead of everyone.

**4. Your strength and your weak spot.** What comes easily to you, and what trips you up. The weak spot is the most useful line in the file: it tells Claude where to push back.

**5. How you work.** Solo or with a team, fast or careful, how you make decisions, which tools you use.

**6. How you write.** Your tone, a few phrases you use, and the ones you never want to see. Mine says no long dashes and simple words.

**7. A quick summary at the top.** Five lines for Claude to read first: who, what, beliefs, voice, current focus. If it reads nothing else, it reads this.

Keep it to a page. A short file read every time beats a long one skimmed.

## Why daily notes matter too

The identity file says who you are. It doesn't say what happened yesterday.

That's what daily notes are for. Mine are short: what I worked on, ideas, anything that changed. When Claude reads the last few days, it knows what I'm in the middle of without me catching it up.

It also works in reverse. When I say "save this thought", Claude adds it to today's note. The next conversation picks it up.

Don't load all of them. Old notes are mostly noise, and more text makes the AI worse at finding what matters. The last few days is enough, plus a search when a specific topic comes up. ([Why less context works better.](/writing/what-is-context-engineering))

## Where to put it

**In the Claude app:** create a Project and add your identity file to its knowledge. Every chat in that Project starts with it. Paste in recent notes when they matter.

**In Claude Code:** Claude Code reads instruction files automatically. A file at `~/.claude/CLAUDE.md` applies to every project on your computer, so that's the place for who you are and how you like to work. Each project's own file covers that project. ([What goes in a CLAUDE.md file.](/writing/what-goes-in-claude-md))

**As a skill:** if your notes live in a folder, like an Obsidian vault, a short skill can tell Claude where to look: read the identity file first, then the last few daily notes, then search only when a topic comes up. That's how mine works. ([What skills are.](/writing/claude-skills))

## Keep it current

The biggest risk isn't a missing file. It's a stale one.

Claude trusts what the file says. If it says you use a tool you dropped three months ago, every answer will assume you still use it. I've had this happen: a draft built on something that was true until recently, because my notes hadn't caught up.

Two habits help:

- **Update the current-focus section** whenever your focus changes.
- **Reread the whole file once a month.** Cut anything that's no longer true.

## Where to start

Open a blank file and answer the seven parts above in under an hour. Put it in a Claude Project or your Claude Code instructions file. Then start your next conversation without explaining anything, and see how much of your usual setup you skip.

The [starter kit](/kit) includes the interview I use to write instructions files like this one.

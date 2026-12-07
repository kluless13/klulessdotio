---
title: "Can you learn to code with AI?"
description: "Yes, if you make it teach you instead of doing the work for you. A study found people who let AI write the code learned less. Here's the loop I used."
short: "Yes, but only if you use AI as a teacher, not a ghostwriter. In Anthropic's 2026 study, people who let AI write the code scored lower on what they'd learned, while people who asked it to explain scored well. Build something real, ask it why at every step, type and break things yourself, and check you can explain what you made."
date: 2026-12-07
category: "AI and building"
---

Yes, if you make the AI teach you instead of doing the work for you. Used as a ghostwriter, it can leave you with working code and almost no new skill. Used as a teacher, it's the fastest way to learn I know.

That isn't only my opinion. In a January 2026 study, Anthropic had 52 mostly junior developers learn a Python library they'd never used. The ones with AI help scored 50% on a quiz afterwards. The ones who coded by hand scored 67%, and the AI group wasn't meaningfully faster. ([The study.](https://www.anthropic.com/research/AI-assistance-coding-skills)) But the people who used the AI to ask questions and get explanations scored well. How you use it is what matters.

I taught myself to code starting around Christmas 2022, when ChatGPT came out. Here's the loop I used, and how to keep the learning from leaking out.

## The short version

- **You can learn with AI.** You can also finish a project with AI and learn nothing. Decide which you're doing.
- **Build something real.** Learning comes from a thing you want to work, not from a course.
- **Ask why, every time.** In the study, people who asked for explanations kept the knowledge. People who handed over the work didn't.
- **Do the breaking and fixing yourself.** Debugging was where the AI-assisted group fell furthest behind.
- **Test yourself.** If you can't explain what each file does, you haven't learned it yet.

## The trap: finishing without learning

Before AI, if you finished a project, you'd learned something, because you had to. Now that link is broken. An AI agent can build a whole website while you watch.

That's great when you just need the website. It's a problem when the point was to learn.

The Anthropic study puts a number on it. The biggest gap between the two groups was on debugging questions: finding and understanding what's wrong. That makes sense. If the AI always fixes the error, you never learn to read one.

So be honest about which mode you're in:

- **Shipping mode:** you want the thing. Let the AI do as much as it can.
- **Learning mode:** you want the skill. Slow it down and make it teach.

Both are fine. Mixing them up is how people spend a year "learning to code" with AI and can't change a button colour on their own.

## How I learned: build first

I don't learn by reading. I learn by building something I want, getting stuck, and then reading. The reading makes sense once I have a real question.

Every skill I've picked up followed the same arc:

1. "I have no idea how to do this."
2. "I can probably figure it out."
3. "Oh, that worked."

A Chrome extension: I searched how to build one, followed a tutorial, broke things, fixed them, shipped it. Scaling a backend: two YouTube videos, a lot of questions to Claude, then I built it. An SDK: I read other people's SDKs, copied their patterns and adapted them. Each time, the knowing came from the doing, not before it.

## The loop

This is the loop I still use whenever I hit something I don't know:

1. **Hit something you don't know.**
2. **Assume you can probably figure it out.** This is the step most people skip.
3. **Ask the dumbest possible question.** "What is an API?" is a fine place to start.
4. **Build the smallest possible version.**
5. **Break something.**
6. **Fix it.**
7. **Repeat until it works.**

AI makes steps 3 and 6 much faster. It can't do step 2 for you, and it shouldn't do step 6 for you every time.

## How to make AI teach instead of do

The difference is in what you ask for. Some prompts that keep you learning:

- **"Explain what this does, line by line, like I'm new."** Then read it before you run it.
- **"Don't write it. Give me a hint."** Then try it yourself first.
- **"I think this error means X. Am I right?"** Guess before you ask. Being wrong is useful.
- **"Here's my version. What would you change, and why?"** Write it, then get it reviewed.
- **"Quiz me on what we just built."** Five questions at the end of a session shows you what stuck.

## What to build

Pick something:

- **you'd actually use,** so you care whether it works;
- **slightly beyond what you can do now,** so there's something to learn;
- **with a clear "done",** so you finish.

"I want to learn JavaScript" is hard to start. "I'm building a page that shows my reading list" uses JavaScript, and it gives you a reason to learn each piece.

Finish it, even if it's ugly. A finished mess teaches you more than a perfect project you abandoned.

## How to tell if you're learning

Three tests, after each project:

- **Can you explain what each file does,** in a sentence, without looking it up?
- **Can you make a small change on your own,** like moving a section or changing a colour?
- **When you see an error, can you guess roughly what's wrong** before you paste it into the AI?

If the answer is no, you shipped. That's fine. But go back and ask "why" until the answer is yes.

## Where to start

Pick one small thing you want this week. Before you ask the AI to build it, tell it: "I'm learning. Explain each step, and let me try things before you do them."

If you can't code yet and want the practical setup, start with [how someone who can't code can use Claude Code](/writing/claude-code-if-you-cant-code). The [starter kit](/kit) has the prompt I'd start with.

---
title: "How can someone who can't code use Claude Code?"
description: "Describe what you want, let Claude Code build it, and ask until you understand it. A step-by-step start from someone who couldn't explain an API."
short: "Describe what you want in plain English, let Claude Code build it, then make it explain every change until you understand it. You don't need to write code. You need to be clear about what you want."
date: 2026-12-07
category: "AI and building"
---

You describe what you want in plain English, Claude Code builds it, and then you make it explain every change until you understand what it made. You don't need to write code. You do need to be clear about what you want, and willing to look at the result.

I started from zero. I couldn't explain what an API was. Now most of this website is built with Claude Code: 145 of the 205 changes in its history. Here's how I'd start if I were doing it again.

## The short version

1. **Use the desktop app.** Download Claude, sign in, open the Code tab and pick a folder. No terminal needed.
2. **Pick one small thing you actually want.** A personal website, or a tool that saves you ten minutes a day.
3. **Describe the outcome, not the code.** Say what it should do and who it's for.
4. **Look at what it made.** Ask it to run the thing and show you.
5. **Ask it to explain every change** in plain words, until it makes sense.

Repeat steps 3 to 5. That's the whole method.

## Where I started

I've written about [why I believed I wasn't a programming person](/writing/im-not-a-programming-person) for years. The short version: one look at C in school, I picked biology, and the label stuck until a real problem came along.

When I did start, I couldn't read documentation. "Backend" was a vague idea. First I learned to prompt my way through simple projects. Later I was shipping SDKs in TypeScript and Python.

I didn't take a course. I built things I needed and asked questions until I understood them. Claude Code makes that loop much shorter than it was for me.

## Step 1: get it running

The easiest way in is the Claude desktop app. Download it from [Claude Code's docs](https://code.claude.com/docs/en/overview), sign in, open the Code tab and choose a folder for your project. Everything happens in a chat window.

If you're comfortable opening a terminal, you can install the command-line version with one line (on a Mac or Linux):

```shell
curl -fsSL https://claude.ai/install.sh | bash
```

Then open a new terminal, go into your project folder and type `claude`.

I started in the terminal. These days I use the desktop app, and I'd point anyone new there first.

Either way, Claude Code needs a paid Claude plan or API credits.

## Step 2: pick something small that's yours

Your first project should be small enough to finish in an afternoon and something you'd actually use. Motivation matters more than the idea.

Good first projects:

- a one-page personal website
- a script that renames a messy folder of files
- a page that shows something you check every day, like the weather or a price

Bad first projects: "an app like Uber". Too big. You'll lose the thread before you learn anything.

## Step 3: describe the outcome, not the code

You don't need to know how to build it. You need to know what it should do. Something like:

> Build a one-page website for a small bakery. Show the opening hours, three products with prices, and a contact form. Keep it simple. Explain each file you create as if I've never coded.

The last line matters. It turns Claude Code from a builder into a teacher.

## Step 4: look at what it made

Ask Claude Code to run it and tell you how to see it. For a website, it'll start it and give you a link to open in your browser.

Then react like a customer. "The hours are too small." "Put the contact form at the top." "Make it work on a phone." Plain words are fine.

## Step 5: make it explain itself

This is the step that turns building into learning.

My one rule, from the start, is never accept code you don't understand. You don't need to understand every line. But you should be able to say what each file does and why it's there.

Questions I still ask all the time:

- "What did you just change, and why?"
- "Explain this file like I'm new to this."
- "What would break if I deleted this?"
- "Is there a simpler way?"

No question is too basic. That's the advantage of asking a machine: nobody's judging you.

## When it breaks

It will break. That's normal, and it's where most of the learning happens.

When something goes wrong, tell Claude Code what you saw, or paste the error message. It'll read it and try a fix. Then ask what went wrong, so next time you'll recognise it.

The knowing comes from the doing, not before it. I've written up [the loop I've used for everything I've learned](/writing/can-you-learn-to-code-with-ai), and how to make AI teach you instead of doing the work for you.

## What you'll still need to learn

Claude Code writes the code, but a few ideas will make you much faster:

- **Files and folders.** Where your project lives and what's in it.
- **Error messages.** You don't need to fix them, but learn to copy them and read the first line.
- **Saving versions.** Ask Claude Code to set up git for your project, so you can always go back to a version that worked.
- **How the thing reaches people.** For a website, that means hosting. Ask Claude Code to walk you through putting it online.

Learn these as you need them, not before. That's been my approach to everything: just enough to ship the next thing.

## Why Claude Code and not a no-code builder?

Tools like Lovable, Bubble and Replit are good at getting an app on screen fast, inside their own platform. If that's all you need, use them.

I'd still start with Claude Code, for two reasons. It works on ordinary files on your own computer, so whatever you build is yours and isn't tied to one platform. And because you can ask it why at every step, you learn as you go. After a few projects, you'll understand what you're building, not just that it works.

## Start this week

Pick one small thing. Describe it. Look at it. Ask why. Do it again tomorrow.

If you want a head start, the [starter kit](/kit) has the prompt I'd start with: the agent interviews you, then writes its own notes on how you like to work. That way you don't have to repeat yourself every session.

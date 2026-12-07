---
title: "How do I set up Claude Code for a new project?"
description: "A folder, version history, a notes file, permissions, the tools you need, and a plan before any code. The first hour of every project I start."
short: "Install Claude Code, make a folder, ask Claude to set up git, then have it interview you and write a CLAUDE.md. Pick a permission mode, connect only the tools this project needs, and make the first request a plan, not a build. That's about an hour, and every project after it goes faster."
date: 2026-12-07
category: "AI and building"
---

Make a folder, ask Claude to set up version history, and have it interview you and write the project's notes file. Then decide how often it should ask before acting, connect only the tools the project needs, and make your first request a plan, not a build.

That's about an hour. Most setup guides stop once Claude Code is installed. Installing takes two minutes. It's the next hour that decides whether the project goes smoothly.

## The short version

1. **Install it.** The desktop app, or one line in the terminal.
2. **Make a folder** for the project and open Claude Code in it.
3. **Turn on version history.** Ask Claude to set up git, so every change can be undone.
4. **Write the notes file.** Have Claude interview you and write a CLAUDE.md.
5. **Pick a permission mode.** How often Claude asks before acting.
6. **Connect the tools this project needs,** and nothing else.
7. **Start with a plan.** Ask it to look around and propose, before it builds.

## Step 1: install it

The easiest way is the Claude desktop app: sign in, open the Code tab and choose a folder. If you're happy in a terminal, on a Mac or Linux it's one line:

```shell
curl -fsSL https://claude.ai/install.sh | bash
```

Then type `claude` in your project folder. It also runs on the web and inside editors like VS Code and Cursor. Either way you need a paid Claude plan or API credits. If you've never coded, [this post](/writing/claude-code-if-you-cant-code) walks through the first day.

## Step 2: one folder per project

Make a new folder for the project, even if it's empty, and open Claude Code there. Claude works inside the folder you give it. Keeping each project in its own folder keeps its notes, files and history separate, and stops one project's rules leaking into another.

## Step 3: turn on version history

Before anything else, ask:

> Set up git for this folder, and make sure anything secret, like .env files, is never saved to it.

Git is version history for code. Every change Claude makes can be looked at, compared and undone. It's the single best safety net you have, and Claude does all of it for you. You never need to learn the commands. You just say "save this as a version" or "go back to how it was this morning".

The second half of that request matters too. Passwords and keys usually live in a file called `.env`. It should never be saved to git, especially if you'll put the project on GitHub later.

## Step 4: write the notes file

CLAUDE.md is a file Claude reads at the start of every session: what the project is, how you like to work, the rules that always apply. Without it, you repeat yourself every time.

Don't write it by hand. For an existing project, type `/init` and Claude drafts one from the code. For a new one, paste the interview prompt from [what should go in a CLAUDE.md file](/writing/what-goes-in-claude-md). Claude asks you questions one at a time, then writes the file and shows it to you before saving.

Three rules I put in every one:

- Ask me clarifying questions before you guess.
- Align with me before making changes.
- When I say "recon only", look and report back without changing anything.

## Step 5: pick how often it asks

Claude Code has permission modes, which decide what it can do without asking you first. Press `Shift+Tab` to switch between them. New sessions in the terminal now start in auto mode, so if you want it to ask more while you're learning, switch down. The ones that matter:

- **Default.** It reads freely and asks before editing files or running commands. The most cautious place to start.
- **Accept edits.** It edits files without asking, but still asks before most commands. Good when you're watching and reviewing as it goes.
- **Plan.** It can look but not change anything until you approve a plan. Good for the first request on any project.
- **Auto.** It works through everything, with safety checks running in the background. This is how I mostly work now, once a project is set up and I trust the rules in its notes.

Start with the ones that ask more, and loosen them as you build trust. It's how you'd work with a new colleague.

## Step 6: connect only what this project needs

Claude can connect to your other tools through MCP: your design tool, your calendar, your email. Each connection lets it act instead of asking you to copy things in.

But only connect what this project uses. A website project might want your design tool. A bookkeeping project might want your spreadsheets. Tools you use everywhere can be connected once for every project. The how-to is in [how to connect Claude Code to your tools](/writing/claude-code-mcp).

## Step 7: make the first request a plan

The first request in a new project shouldn't be "build it". It should be:

> Recon only please. Look at what's here, then propose a plan for [what you want]. Don't change anything yet.

Read the plan. Push back on anything that's wrong or bigger than you need. Then say go.

This step saves more time than any other. When Claude starts building with a wrong idea of what you want, you spend the next hour undoing it. Two minutes reading a plan avoids that.

## After the first hour

Once the project is running, three habits keep it healthy:

- **Save versions often.** Ask Claude to commit after each piece that works.
- **Review before it goes live.** Read what changed, look at it, run the tests. I often ask a second agent to review too. ([Here's how.](/writing/claude-code-vs-codex))
- **Grow the notes.** When you catch yourself repeating something, say "add that to the notes".

Later you can add skills for procedures you repeat, and hooks for rules that must never be broken. You don't need either on day one.

## Start now

Pick the project you've been putting off. Make the folder. Do steps 2 to 4 tonight, which takes about twenty minutes. Tomorrow, ask for the plan.

If you'd rather not touch a terminal at all, the [starter kit](/kit) sets up a working folder in the desktop app instead, with no code.

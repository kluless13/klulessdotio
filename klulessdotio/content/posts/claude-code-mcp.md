---
title: "How do you connect Claude Code to your tools with MCP?"
description: "One command per tool: claude mcp add, a name and an address, then sign in with /mcp. How I connected Figma, Paper, Cal.com and Resend."
short: "Run claude mcp add with a name and the tool's MCP address, then type /mcp inside Claude Code to sign in. Add --scope user to have it in every project. After that, Claude can read and act in the tool directly, instead of you copying things in and out."
date: 2026-12-07
category: "AI and building"
---

You run one command per tool: `claude mcp add`, a name, and the tool's MCP address. Then you type `/mcp` inside Claude Code and sign in. From then on Claude can read and act in that tool directly, instead of you copying things in and out.

I have four tools connected this way: Figma, Paper, Cal.com and Resend. None of them needed an API key. I signed in through the browser, the same way you'd log in to the website.

## The short version

1. Find the tool's MCP address in its docs. It usually looks like `https://mcp.example.com/mcp`.
2. Add it: `claude mcp add --transport http <name> <address> --scope user`
3. Start Claude Code, type `/mcp`, pick the server and sign in.
4. Ask Claude to do something in that tool.
5. Check `claude mcp list` any time to see what's connected.

## What MCP is, in one paragraph

MCP, the Model Context Protocol, is a standard way for an AI to talk to other software. Anthropic [released it as an open standard](https://www.anthropic.com/news/model-context-protocol) in November 2024, and other AI companies and tools have since adopted it. A tool publishes an MCP server, which is a list of things it lets an AI do: read a design, check a calendar, send an email. Claude Code connects to that server and can then use those actions when your task needs them. One standard means one way to connect everything, instead of a custom setup for each tool.

## Step 1: add the server

Most tools now host their MCP server for you, so you only need the address. Here are two of mine:

```shell
claude mcp add --transport http calcom https://mcp.cal.com/mcp --scope user
claude mcp add --transport http figma https://mcp.figma.com/mcp --scope user
```

The name (`calcom`, `figma`) is just a label you choose. Claude Code prints an `Added` line when it's saved.

Some tools run on your own computer instead. Paper is one: it installs a small program, and you point Claude Code at it with `--` followed by the command that starts it. The tool's docs will give you that line.

## Step 2: pick a scope

The scope decides where the server shows up. There are three:

- **Local (the default).** Only in the project folder where you added it, and only for you.
- **User (`--scope user`).** In every project on your computer, only for you. This is what I use for almost everything, because I want my design and calendar tools wherever I'm working.
- **Project (`--scope project`).** Saved in a `.mcp.json` file in the project, so anyone who works on it gets the same servers. Use this for team tools, and never put keys in that file.

If you're working alone, use `--scope user` and stop thinking about it.

## Step 3: sign in

Start Claude Code and type `/mcp`. You'll see your servers and their status. Pick one that says it needs authentication, and a browser window opens to sign in. That's it.

To check from the terminal, `claude mcp list` shows each server with a status like `Connected` or `Needs authentication`.

## Step 4: use it

You don't call MCP tools by name. You describe what you want, and Claude picks the right tool. Some real things I ask:

- **Paper:** "Read the Library design on the Directions page and build it." Every page on this site started as a Paper design that Claude read directly. No screenshots, no describing layouts in words.
- **Figma:** "Look at this frame and tell me what's different from the live page."
- **Cal.com:** "What's on my calendar this week?" or "Set up a 30-minute intro call type."
- **Resend:** checking what the site's emails look like and whether they went out.

The difference is bigger than it sounds. Without MCP, every one of those is a screenshot, a copy, a paste and an explanation. With it, Claude goes and looks.

## Adding a server from someone else's instructions

A lot of MCP setup guides are written for Claude Desktop or Cursor, and give you a block of JSON instead of a command. Claude Code can take that too: pass the inside of the block (not the outer `mcpServers` wrapper) to `claude mcp add-json` with a name.

Or the easy way: paste the instructions into Claude Code and ask it to add the server for you. It knows the commands.

## Before you add a server

An MCP server can read your data and act for you, so treat adding one like installing an app:

- **Use the official server** from the tool's own docs or Anthropic's directory of reviewed connectors. Search results are full of lookalikes.
- **Prefer browser sign-in over pasted keys.** If a server does need a key, keep it out of any file you commit, and never paste it into a chat.
- **Remove what you don't use.** `claude mcp remove <name>`. Fewer servers means fewer places for things to go wrong.

## Where to go next

The connection I rely on most is to my own notes in Obsidian. That one has its own setup, because Obsidian works a bit differently from the tools above.

And if you're new to Claude Code, the [starter kit](/kit) sets up the notes file that tells Claude how you work. Connect your tools after that, one at a time, when you notice yourself copying something in by hand.

---
title: "What is MCP, and how is it different from an API?"
description: "An API lets one program talk to another. MCP is a standard way for an AI to find and use tools, usually built on top of an API. Here's the difference."
short: "An API is how one program talks to another, and every API is different. MCP, the Model Context Protocol, is one standard way for an AI to discover what a tool can do and use it. Most MCP servers sit on top of an existing API and translate it for the AI."
date: 2026-12-07
category: "AI and building"
---

An API lets one program talk to another, and every API is built differently. MCP, the Model Context Protocol, is a single standard way for an AI to discover what a tool can do and then use it. Most MCP servers sit on top of an existing API and translate it into a form any AI can pick up.

So it's not MCP or an API. It's usually both: the API does the work, and MCP makes it usable by an AI without custom code for every tool.

## The short version

- **An API** is a door into a program. Each one has its own rules, written for developers.
- **MCP** is a standard way to describe those doors to an AI, so it can find them and walk through on its own.
- **An MCP server** is a small program that wraps a tool, often around its API, and lists what the AI can do with it.
- **Who uses it:** Claude, ChatGPT, Gemini, Microsoft Copilot, VS Code, Cursor and more. There were over 10,000 published MCP servers by December 2025.
- **Who owns it:** nobody in particular. Anthropic released it in 2024 and gave it to a Linux Foundation project in 2025.

## An analogy

Think of a restaurant kitchen. The kitchen can make anything on its list, but you can't walk in and cook.

**An API is the kitchen's order system.** If you know exactly how this kitchen takes orders, the codes, the format, the ticket rules, you can send in an order and get food back. Every kitchen's system is different, so a developer has to learn each one.

**MCP is a standard menu, in a format every waiter can read.** The kitchen publishes what it can make, what each dish needs and what comes back. Any AI that speaks MCP can read the menu, choose what fits your request and place the order, without anyone writing custom code for that kitchen.

The kitchen still does the cooking. MCP just made it possible for any waiter to work there on the first day.

## Why it mattered

Before MCP, connecting an AI to a tool meant a developer writing custom code for that pair: this AI, this tool. Ten AIs and a hundred tools meant a thousand connections.

With one standard, a tool publishes one MCP server and every AI that speaks MCP can use it. An AI app supports MCP once and can reach every tool that has a server. That's why it spread fast. Anthropic [released it as an open standard](https://www.anthropic.com/news/model-context-protocol) in November 2024. By December 2025 it had been adopted across the major AI platforms, and Anthropic handed it to the Agentic AI Foundation, a Linux Foundation project it co-founded with Block and OpenAI.

## What an MCP server actually offers

A server tells the AI three kinds of things:

- **Tools:** actions it can take. "Create a calendar event." "Read this design." "Send this email."
- **Resources:** things it can read, like files, records or documents.
- **Prompts:** ready-made instructions for common jobs with that tool.

The AI reads the list, and when your request needs one of them, it calls it. You never name the tool yourself. You say "what's on my calendar this week?" and the AI works out which tool answers that.

## What it looks like in practice

I have four tools connected to Claude this way: Figma and Paper for design, Cal.com for my calendar and bookings, and Resend for the site's email.

The difference is in what I don't do any more. I don't screenshot a design and describe it. Claude reads it from Paper directly and builds it. I don't copy calendar details into a chat. Claude checks Cal.com. Every one of those used to be a copy, a paste and an explanation.

For three of the four I added one address and signed in through the browser. No code, no API keys. [Here's how to connect your own.](/writing/claude-code-mcp)

## When you still want a plain API

MCP isn't a replacement for APIs. It's a layer on top, for AI.

- **Programs talking to programs** with no AI involved still use APIs directly. A website taking payments talks to the payment provider's API, not through MCP.
- **Speed and precision.** An API call does exactly one thing, the same way every time. When an AI is choosing tools, you trade a little predictability for flexibility.
- **Things with no MCP server yet.** Plenty of tools don't have one. An AI agent can still use their API if you, or the agent, write the code to call it.

## Is it safe?

An MCP server can read your data and act for you, so treat adding one like installing an app. Use servers from the tool's own maker or a reviewed directory, prefer signing in through the browser to pasting keys, and remove what you don't use. Search results are full of lookalike servers.

## Where to start

You don't need to understand the protocol to use it. If you use Claude or ChatGPT, look for Connectors or Plugins in the settings: most of those run on MCP under the hood. Connect one tool you use every day, ask the AI to do something in it, and see how it changes your work.

The [starter kit](/kit) walks through connecting your first tools, with no code.

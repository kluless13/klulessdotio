---
title: "How do you make a vibe-coded website that doesn't look like AI slop?"
description: "Make the design decisions before the AI does. Why AI-built sites look the same, and the seven decisions I make first when I build with Claude Code."
short: "AI-built sites look the same because nobody made the decisions, so the model made the most common ones: Inter, a purple gradient, rounded cards. Fix it by deciding first. Pick the fonts, colours, one button style and what to leave out, put them in a design the AI can read, and say no a lot. That's all taste is here: knowing what you want and noticing when you didn't get it."
date: 2026-12-12
category: "AI and building"
---

Make the design decisions yourself, before you ask for any code. AI-built sites look the same because nobody decided anything, so the model filled in the most common answer every time.

You don't have to take my word for it. Anthropic, the company behind Claude, says that without guidance its model will almost always give you [Inter, purple gradients on white and minimal animation](https://claude.com/blog/improving-frontend-design-through-skills). It isn't bad design. It's the average of every website it has seen.

## The short version

1. Say what the site should feel like, in one plain sentence.
2. Collect things you love and write down why.
3. Choose two fonts, by name.
4. Choose one main colour and one background.
5. Choose one button style and use it everywhere.
6. Write a list of what you don't want.
7. Draw it first, then have the AI build the drawing.

## What AI slop looks like

You've seen it. A centred headline that could belong to any company. A purple to blue gradient. Three rounded cards with three icons. A small capital-letter label above every heading. Everything fades in as you scroll.

None of those is wrong on its own. Together they say nobody was home.

## Taste is something you can practise

Taste sounds like something you're born with. I don't think it is. It's two skills: knowing what you like, and being able to say why.

I built mine up in an obvious way. I kept a list. My [Library](/library) is 32 buttons and 10 fonts I like, each with one line on the reason. "Feels like it has weight when you press it." "Swiss, but softer." "A serif with a bit of wobble."

That one line is the exercise. "I like this button" doesn't help you or the AI. "I like it because there's a darker lip under it that goes away when you press it" is something you can build.

Try it for a week. Save one thing a day and write one sentence on why it works.

## The decisions I made for this site

**The feeling, in a sentence.** Calm and alive, with very little on screen until you go looking. Every later choice had to fit that.

**Two fonts.** Instrument Sans to use the site, Newsreader to read it. Here are [my ten favourites](/writing/best-fonts-for-websites-2027) if you need a place to start.

**One button.** A navy rectangle with 10 pixel corners and a light line on top. Not a pill. The same one on every page.

**One big idea.** The background is a sky that follows the real weather where I am. That's where all the showing off went, so everything else could stay quiet.

**A list of what I didn't want.** No small capital-letter labels. No decorative lines. No dithered, grainy textures. No scenery in the sky: no hills, no drawn sun. This list did more work than any other, because an AI is very good at adding things.

## Draw it before you build it

I design every page in Paper first, and Claude Code reads the design and builds it. I look at several versions next to each other and pick one, which is much easier than describing what's wrong with the only version I've got.

If you can't draw, ask for variations. Not "make me a landing page", but "give me three layouts for this content that look nothing like each other". Then choose, and say why.

## How to talk to the AI about design

Vague words get average results. Swap them for things it can measure.

| Instead of | Say |
|---|---|
| Make it modern | Geist, one weight for headings, lots of space, no gradients |
| Make it pop | One accent colour, only on the main button |
| Make it premium | Fewer things on screen, bigger margins, smaller text |
| Make the button nicer | A 3px darker lip, a 1px light line on top, drop 1px on press |
| It looks like AI | Remove the cards, the icons and the label above the heading |

Put the decisions in your project's notes file, so every session starts with them. I wrote about [what goes in that file](/writing/what-goes-in-claude-md).

There's also a frontend design skill from Anthropic, made for exactly this problem. It's worth trying. But it can only push the model away from the average. It can't tell it what you like.

## The last step is taking things away

When the page is done, go through it and ask of each thing: would anyone miss this? When I redid this site, the code section and the "find me" links went that way.

Anyone can make a website now. The ones worth looking at are the ones where somebody chose.

If you want the full build process, here's [how I built this site with Claude Code](/writing/how-i-built-my-website-with-claude-code), and [the thinking behind the design](/writing/how-to-design-a-beautiful-website).

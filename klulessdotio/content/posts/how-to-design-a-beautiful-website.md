---
title: "How do you design a beautiful website on purpose?"
description: "Decide what it should feel like, give it one big idea, and make every other choice serve that. The decisions and the measurements behind 1tx.dev."
short: "Start with a feeling, not a layout. Choose one big idea and let everything else stay quiet. Write down what would make the site a failure, design several versions side by side, and measure the things beauty tends to break, like whether the text can be read. On this site that meant a live sky as the one big idea, and checking text contrast in 288 combinations of time and weather."
date: 2026-12-12
category: "AI and building"
---

Decide what the site should feel like, pick one big idea that carries that feeling, and make every other choice serve it. Beautiful websites aren't the ones with the most on them. They're the ones where you can tell somebody meant it.

Here's how that worked on this site, including the parts that fought back.

## The short version

1. **Start with a feeling,** in one sentence.
2. **Pick one big idea.** Spend your effort there.
3. **Write down what would make it a failure,** before you build.
4. **Design several versions** and look at them side by side.
5. **Measure what beauty breaks:** reading, speed, movement.
6. **Remove things until it hurts.**

## Start with a feeling

Mine was: calm and alive, with very little on screen until someone goes looking.

It doesn't mention a layout, a colour or a font. But it answers questions. Should the menu have eight links? No. Should the timeline be open when you arrive? No, one line that opens if you want it. Should something move? Yes, slowly.

If your sentence doesn't rule anything out, it isn't finished.

## One big idea

The background here is a sky. It follows the real time and weather where I live: dawn, overcast, rain, a storm with lightning inside the clouds. Most of the time there's nothing drawn at all, just slow colour.

That idea is the whole site. Because the sky does so much, nothing else has to. The text is plain, the buttons are all the same, and the page is mostly empty.

Most sites that feel messy have three big ideas. Pick your favourite and save the other two.

## Write down what failure looks like

Before building, we wrote a list called anti-goals: things that would make the site a failure even if everything technically worked. Mine included:

- Text or buttons become hard to read at some time of day or in some weather.
- Looking through my posters feels like a plain scroll.
- It still reads like a résumé.
- The animation makes the site slow or drains a laptop.

It's the most useful list you can make. Goals tell you what to add. Anti-goals tell you when to stop.

## Beauty fights reading, so measure it

A sky that changes all day is lovely, and a terrible thing to put text on. One sky can go from deep blue to almost white.

The first idea was to switch the text between black and white depending on the background. It failed: at the worst moments the contrast was as low as about 1.1 to 1, which is close to invisible.

So the sky got limits. A light sky is never allowed to get too dark, and a dark sky is never allowed to get too bright. The whole page then picks one tone and sticks to it.

Then we checked a prototype, every half hour of the day in six kinds of weather. Across 288 combinations, the main text never dropped below 5.2 to 1. The usual minimum is [4.5](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html).

You probably don't have a sky. But you might have a photo behind a headline, and it's the same problem. Find the worst case and test that one.

## Space is part of the design

The emptiest parts of a page do the most work. They tell you where to look.

I learned that from making posters, where one object and a lot of nothing beats a full page every time. On a website it means bigger margins than feel comfortable, fewer words per line, and one thing per screen that matters. There's more on that in [what makes a good poster](/writing/what-makes-a-good-poster).

## Small things people feel but don't notice

- **One button, everywhere.** It has a little depth and a band of light that sweeps the border when you hover. The button itself never grows or jumps.
- **Movement with a reason.** The sky moves because weather moves. The sky pauses when nobody's looking.
- **Two fonts.** One to use the site, one to read it.
- **Something to find.** There's a quiet mode, and in it a bookshelf where the books fall over if you knock them. Most people will never see it, and that's fine.

## Respect the person looking at it

Some people get dizzy from animation and turn on a setting that asks sites to move less. Here, that stops the rain, the lightning and the rotating greeting when the page loads. And when you switch tabs the sky stops drawing, so it isn't using your battery.

It's easy to skip this because nobody will complain. That's a good reason to do it.

## Design it before you build it

I work in Paper, with several versions of the same page next to each other. Seeing three options makes the right one obvious in a way that fixing one option never does. Once I've picked, Claude Code reads the design and builds it.

The order matters. If you start with code, you'll keep the first thing that works.

## Where to start

Write the sentence. Then write three things that would make you embarrassed to share the site. You now know more about your design than most people do when they hire someone.

After that, [choose your fonts](/writing/best-fonts-for-websites-2027), [pick one button](/writing/favourite-css-buttons-2027), and see [the tools I'd build it with](/writing/best-stack-to-build-a-website-2027).

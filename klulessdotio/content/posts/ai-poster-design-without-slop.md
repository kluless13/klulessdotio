---
title: "How do you use AI for poster design without making slop?"
description: "Look for the image first. If it doesn't exist, have AI make that one piece, then do the layout and the type yourself. Here's the workflow."
short: "Never ask AI to make the whole poster. Look for the image you need first, and only generate it if you can't find it. Even then, ask for one part, like an object on a plain background or a paper texture, and put the poster together yourself in a design tool. You keep the idea, the layout and the type, which are the parts people can feel. AI does the part that used to need a studio."
date: 2026-12-12
category: "AI and building"
---

Don't ask AI to make the poster. Ask it for the one piece you can't find, then put the poster together yourself.

I look for the image first. If what I'm picturing doesn't exist, I make it with Nano Banana, Google's image model. It's the backup, not the starting point.

When you ask for a whole poster, you get the average of every poster: the light in the usual place, the subject in the middle, words that look like words until you read them. When you ask for a single oil barrel, tilted, in the dark, you get a part. What you do with it is still up to you.

## The short version

- **You** have the idea, choose the object, and set the layout and the type.
- **Look first.** A real photo of the right thing usually beats a generated one.
- **AI** fills the gap when you can't find it: one object, one texture or one background at a time. I use Nano Banana.
- **You** put it together in Figma, fix it, and take things out.
- **Type is never generated.** Always set it yourself.

## Why the whole-poster prompt fails

A poster is a set of decisions. Where the object sits. How much space it gets. Which word is bigger. What isn't there. Those decisions are the design.

Put all of them in one prompt and the model makes them for you, and it makes the likeliest choice each time. The result can look impressive and say nothing. That's what I'd call slop: not ugly, just undecided.

AI should take away the barrier, not the thinking. You might not have a photo studio to light a barrel in. You can still know that you want one.

## The workflow

### 1. Have the idea without the AI

Five words, and an object. If you don't know what the poster is about yet, no tool will help. [What makes a good poster](/writing/what-makes-a-good-poster) covers this part.

### 2. Look for it first

Know exactly what you're picturing, then go and look: your own photos, stock libraries, product shots. Check you're allowed to use what you find.

Looking is part of the work. You'll often find something better than what you had in mind, and you'll get clearer about what you want.

### 3. If you can't find it, ask for one thing

```tools
nano-banana
```

This is when I open Nano Banana. Describe the piece like you're briefing a photographer:

> A single black steel oil barrel, tilted 30 degrees, floating. Plain black background. One soft light from the upper right, so only the edge of the barrel is lit. Product photography. No text, no logos, no other objects. Leave empty space all around it.

The parts that matter most:

- **One object.** Two objects means it decides how they relate.
- **A plain background,** so you can cut it out.
- **Where the light comes from.** You'll need this to match when you combine pieces.
- **What to leave out.** Text, logos, extra props.
- **Space around it,** so you aren't stuck with its framing.

### 4. Make many, keep one

Ask for a dozen and throw most of them away. You're choosing, the way a photographer goes through a roll of film. If none are right, change one thing in the brief, not five.

### 5. Build it by hand

```tools
figma
```

Bring the piece into your design tool. I use Figma for posters. Now do the real work:

- Cut the object out and place it yourself. Try it too big, then too small, then half off the page.
- Set your margins and your grid.
- Set the type with a real font.
- Match the light. If the object is lit from the right, so is everything else.

### 6. Rough it up

AI images are too clean. Real things have creases, grain and torn edges. A layer of folded paper over the top, or an edge that looks ripped, brings it back to something a person might have made. Textures like these are also a great thing to generate, because nobody looks at them directly.

```posters
nvda-nvda-earnings-9 | Graphics cards stacked on white, with a torn black edge across the bottom
nvda-nvda-earnings-11 | A tower of graphics cards between two ripped black edges
nvda-nvda-earnings-18 | Stacked graphics cards behind a torn strip of paper
```

*Ripped edges and creased paper on my NVIDIA earnings posters.*

### 7. Take one thing out

There's always something.

## What I'd never generate

- **The type.** Even when the spelling is right, the spacing isn't yours. Set it in a real font, where you can change it.
- **A living artist's style by name.** Describe the light, the colour and the mood instead.
- **Facts.** If there's a price or a date on the poster, type it in yourself and check it.

## How to tell if it's slop

Ask these before you post it:

1. Can I say what it's about in five words?
2. Did I choose where everything goes?
3. Is there anything on it I can't explain?
4. Would it still work with a different picture of the same object?

If the answer to the last one is yes, that's good. It means the idea is holding it up, not the rendering.

## It works for websites too

The same split works on a web page. You choose the layout, the type and the one big idea. The AI makes the parts, or writes the code. I wrote about that in [how to make a vibe-coded site that doesn't look like AI slop](/writing/vibe-coded-website-design-taste).

It's a partnership, with the roles the right way round. The person has the taste. The machine has the patience.

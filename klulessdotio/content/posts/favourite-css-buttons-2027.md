---
title: "My 12 favourite CSS buttons for 2027, with code"
description: "Twelve buttons I keep going back to, from Mac OS X Aqua to the weighted blue key, with the CSS that matters and which ones people can actually read."
short: "My favourite button for 2027 is the weighted one: a solid colour with a darker lip under it that drops when you press. Below are 12 I love, from Windows 95 to Liquid Glass, with the CSS that makes each one work. I also measured their label contrast. Most of the glossy classics would fail today's standard."
date: 2026-12-12
category: "AI and building"
---

My favourite button for 2027 is the weighted one: a solid colour with a darker lip under the face, so it looks like a key you could press. When you press it, the lip disappears and it sinks by a pixel.

I keep a [Library](/library) of 32 buttons I like, all rebuilt in CSS. These are the 12 I'd show someone first. Every one has its full code on its own page, and you can click them there.

## The short version

- **Best all-rounder:** weighted. It has depth without looking old.
- **Most fun:** Aqua, the glassy blue one from Mac OS X.
- **Safest:** the shadcn/ui default. Nobody will ever complain about it.
- **Hardest to get right:** Liquid Glass.
- **Check the contrast before you copy a retro one.** The glossy green download button scores 1.5 to 1 at its lightest point. The usual minimum is 4.5 to 1.

## Buttons with weight

### 1. Weighted

```buttons
weighted
```

Feels like it has weight when you press it. I first noticed it on exa.ai.

```css
.weighted {
  padding: 10px 18px;
  border-radius: 12px;
  border: 1px solid #1a2fb8;
  background: linear-gradient(180deg, #3a55ff, #2340f0);
  color: #fff;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.28),
    inset 0 -3px 0 rgba(0, 0, 60, 0.28),
    0 2px 4px rgba(20, 30, 120, 0.35);
}
.weighted:active {
  transform: translateY(1px);
  box-shadow: inset 0 2px 4px rgba(0, 0, 60, 0.35);
}
```

The line doing the work is `inset 0 -3px 0`. That's the lip. [Try it](/library/weighted), or read [how to build one step by step](/writing/css-button-that-feels-heavy).

### 2. Keycaps

```buttons
keycaps
```

Shortcuts that look like real keys. The same trick as the weighted button in pale grey, sized to a square. If your site has keyboard shortcuts, show them [like this](/library/keycaps).

### 3. Segmented control

```buttons
segmented
```

Pick one and it sits up. The options share one sunken track, and the chosen one becomes a raised card. [See it](/library/segmented).

## Buttons with history

### 4. Aqua

```buttons
aqua
```

Glassy, a bit of jelly. It's a blue pill with a white gloss band over the top half and a glow along the bottom edge. When Apple showed the look in January 2000, Steve Jobs said of its red, yellow and green window buttons that you'd want to [lick them](https://www.salon.com/2000/01/26/aqua/).

```css
.aqua {
  padding: 7px 28px;
  border-radius: 999px;
  border: 1px solid #1b4e9e;
  background:
    linear-gradient(180deg, rgba(255,255,255,0.9), rgba(255,255,255,0.35) 46%, rgba(255,255,255,0) 50%),
    linear-gradient(180deg, #8ec5ff, #3d8cf0 50%, #2a78e6 52%, #7cc0ff);
  color: #0b1a33;
  box-shadow: 0 2px 4px rgba(0,30,80,0.35), inset 0 -2px 4px rgba(160,220,255,0.6);
}
```

Two gradients stacked on top of each other. That hard stop near 50% is the whole glossy look. [Full code](/library/aqua).

### 5. Bevel

```buttons
bevel
```

Windows 95 and 98. Light from the top left, always. No gradient, no radius, just four stacked inner lines: white and pale grey on two sides, black and dark grey on the other two. [See it](/library/bevel).

### 6. Luna start

```buttons
luna-start
```

The Windows XP start button, and probably the most clicked green button there was. Square on the left, rounded on the right, with a bold italic label. [See it](/library/luna-start).

### 7. Glossy download

```buttons
glossy-download
```

Big, green, shiny, impossible to miss. If you were online around 2006, you clicked one of these. [See it](/library/glossy-download).

## Buttons that work everywhere

### 8. shadcn/ui

```buttons
shadcn-ui
```

The classics: default, secondary, outline and ghost. Four flat variants, one size, one radius. A lot of AI-built sites use these, which is the only thing wrong with them. [See the set](/library/shadcn-ui).

### 9. Primer green

```buttons
primer-green
```

GitHub's. Calm green, tiny shadow. It's flat, but the one pixel of shadow underneath stops it looking like a label. [See it](/library/primer-green).

### 10. Neo-brutalist

```buttons
neo-brutalist
```

Thick border, hard shadow. The whole look is one line, `box-shadow: 4px 4px 0 #000`, with no blur. [See it](/library/neo-brutalist).

## Buttons made of glass

### 11. Liquid Glass

```buttons
liquid-glass
```

Clear glass with bright edges that bend the light. Apple [announced the material](https://www.apple.com/newsroom/2025/06/apple-introduces-a-delightful-and-elegant-new-software-design/) in June 2025. My CSS version gets close with bright inner edges and a blurred ring around the rim, but it only looks good over a colourful background. [See it](/library/liquid-glass).

### 12. Mine

```buttons
mine
```

Where all of the above ended up: a navy gradient by day and white by night, 10px corners, a thin light line along the top, and a bright band that sweeps around the border on hover. It's on every page of this site. [See it](/library/mine).

## Which ones can people actually read?

I checked the label against the background colours in each button's gradient, using the standard web contrast formula. The usual minimum for normal text is [4.5 to 1](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html).

| Button | Lowest contrast | Passes 4.5? |
|---|---|---|
| shadcn/ui default | 17.0 | Yes |
| Neo-brutalist | 16.1 | Yes |
| Mine (day) | 12.0 | Yes |
| Bevel | 11.9 | Yes |
| Weighted | 5.4 | Yes |
| Primer green | 4.5 | Just |
| Luna start | 2.2 | No |
| Glossy download | 1.5 | No |

The old glossy buttons got away with it by putting a dark shadow on the label. If you love that look, use a darker base colour or a dark label.

## How to choose one

Pick one style and use it everywhere. A page with a glass button, a flat button and a 3D button looks like three people made it.

Then make three versions of that one style: the main action, a quieter second choice, and a plain text one. That's enough for almost any site.

All 32 are in the [Library](/library), free to copy.

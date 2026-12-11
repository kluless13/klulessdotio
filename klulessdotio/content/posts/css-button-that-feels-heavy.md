---
title: "How do you make a CSS button that feels heavy when you press it?"
description: "Three things: a darker lip under the face, a light line on top, and a press that removes the lip and moves it 1px. The full CSS, step by step."
short: "Give the button a darker lip along the bottom and a thin light line along the top, both with inset box shadows. When it's pressed, remove the lip and move the button down by one pixel. The lip makes it look thick, and losing it makes it feel pressed. No images, no JavaScript."
date: 2026-12-12
category: "AI and building"
---

Give it a darker lip along the bottom edge and a thin light line along the top, both made with inset shadows. When someone presses it, take the lip away and move the button down one pixel. That's the whole trick.

People call this a skeuomorphic or 3D button. I call it weighted, because the good ones feel like they have weight. I saw one on exa.ai and rebuilt it for my [Library](/library/weighted).

## The short version

1. Start with a solid colour and a very slight gradient.
2. Add a lip: `inset 0 -3px 0` in a darker shade.
3. Add a light line: `inset 0 1px 0` in see-through white.
4. Add a small soft shadow under the button.
5. On press, swap all of that for one inner shadow and move it down 1px.

```buttons
weighted
```

## Step 1: a face that isn't quite flat

```css
.button {
  padding: 10px 18px;
  border: 1px solid #1a2fb8;
  border-radius: 12px;
  background: linear-gradient(180deg, #3a55ff, #2340f0);
  color: #fff;
}
```

The gradient goes from slightly lighter at the top to slightly darker at the bottom. You shouldn't notice it. If you can see the gradient, it's too strong.

The border is darker than the face. It holds the edge together.

## Step 2: the lip

```css
box-shadow: inset 0 -3px 0 rgba(0, 0, 60, 0.28);
```

`inset` draws the shadow inside the button. `-3px` pulls it up from the bottom edge. The `0` blur keeps it as a hard line, so it reads as a side you can see and not as a shadow.

The colour is dark blue, not black. Black on a coloured button looks dirty.

## Step 3: the light

```css
box-shadow:
  inset 0 1px 0 rgba(255, 255, 255, 0.28),
  inset 0 -3px 0 rgba(0, 0, 60, 0.28),
  0 2px 4px rgba(20, 30, 120, 0.35);
```

Light comes from above, so the top edge catches it. One pixel is enough. The last line is the soft shadow on the page, tinted blue to match.

## Step 4: the press

```css
.button:active {
  transform: translateY(1px);
  box-shadow: inset 0 2px 4px rgba(0, 0, 60, 0.35);
}
```

This is the part that makes it feel heavy. The lip goes, so the button looks thinner. It drops by a pixel. And a soft shadow appears inside the top, as if the face has gone below the surface.

Don't animate the press down. A real key moves the moment you push it. If you add a transition, put it on the release only:

```css
.button { transition: transform 120ms ease-out, box-shadow 120ms ease-out; }
.button:active { transition-duration: 0ms; }
```

## Step 5: the parts people forget

**A focus ring.** Some people use the keyboard and never press with a mouse.

```css
.button:focus-visible { outline: 2px solid #2340f0; outline-offset: 3px; }
```

**A size you can tap.** The accessibility minimum is [24 by 24 pixels](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html), and the stricter level asks for 44 by 44. Aim for the bigger one on phones.

**Less movement for people who ask for it.**

```css
@media (prefers-reduced-motion: reduce) {
  .button { transition: none; }
  .button:active { transform: none; }
}
```

The lip still disappears, so it still feels pressed.

**Contrast.** White on this blue scores at least 5.4 to 1, above the usual 4.5 minimum. Check yours if you change the colour.

## Change the colour without breaking it

Pick your face colour, then keep the same relationships: the border is the darkest, the bottom of the gradient is a little darker than the top, and the lip is a see-through dark version of the same hue.

There's a [dark one](/library/weighted-dark) and a [light one](/library/weighted-light) in the Library if you'd rather copy than mix.

```buttons
weighted-light
weighted-dark
```

## Why it works

A flat button tells you it's a button by its shape and colour. A weighted one tells you what will happen when you touch it. You can see it has somewhere to go.

I wouldn't put it on everything. Use it on the one action that matters on the page, and let the others stay quiet.

## If you're building with AI

Don't ask for "a 3D button". You'll get something from 2010. Give it the recipe: "a 3px inset lip in a darker shade, a 1px light line on top, and on press remove the lip and move down 1px". The agent does the typing. Knowing what you want is the part that's yours.

More buttons I love, with code: [my 12 favourites for 2027](/writing/favourite-css-buttons-2027).

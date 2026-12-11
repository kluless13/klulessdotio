---
title: "Glassmorphism, neumorphism, claymorphism or Liquid Glass?"
description: "Four soft button styles, how to tell them apart, the CSS behind each, and which ones I'd actually use on a real site in 2027."
short: "Glassmorphism is a frosted pane over colour. Neumorphism is a button pushed out of a same-coloured surface. Claymorphism is soft and puffy. Liquid Glass is clear, with bright edges that bend the light. For a real site, I'd use frosted glass over a photo or gradient, clay for something playful, and neumorphism almost never, because the button blends into the page."
date: 2026-12-12
category: "AI and building"
---

The quick way to tell them apart: glassmorphism is frosted, neumorphism is the same colour as the page, claymorphism is puffy, and Liquid Glass is clear with bright edges. They all try to make a flat screen feel soft, and they all fail in different ways.

I rebuilt one of each for my [Library](/library), so here's what each one is made of and when I'd use it.

## The short version

| Style | What it looks like | The CSS that makes it | Use it for |
|---|---|---|---|
| Glassmorphism | Frosted pane over colour | `backdrop-filter: blur()` | Controls over photos and gradients |
| Neumorphism | Pushed out of the surface | Two shadows, one light, one dark | Almost never |
| Claymorphism | Soft, puffy plastic | Two inner shadows, big radius | Playful products |
| Liquid Glass | Clear, with bright bent edges | Blur at the rim, bright inner lines | A few floating controls |

## Glassmorphism

```buttons
frosted-glass
```

A frosted pane over colour. The fill is almost clear, and a blur frosts whatever sits behind it.

```css
.glass {
  padding: 10px 20px;
  border-radius: 14px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(255, 255, 255, 0.06);
  color: rgba(255, 255, 255, 0.94);
  backdrop-filter: blur(18px) saturate(160%) brightness(1.25);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.2), 0 10px 30px rgba(0, 0, 0, 0.35);
}
```

The line that matters is [`backdrop-filter`](https://developer.mozilla.org/en-US/docs/Web/CSS/backdrop-filter). The line people forget is the thin bright one along the top, which is what turns a blurry box into glass.

**Where it fails:** on a plain background. There's nothing to frost, so it's just a grey box. It also depends on what's behind it, so text that reads well over a dark photo can vanish over a bright one. [See it](/library/frosted-glass).

## Neumorphism

```buttons
neumorphic
```

Pushed out of the surface. The button is exactly the same colour as the page, and only the shadows show you where it is.

```css
.neumorphic {
  padding: 12px 22px;
  border-radius: 14px;
  background: #e0e5ec;
  color: #4a5568;
  box-shadow: 6px 6px 12px #a3b1c6, -6px -6px 12px #fff;
}
.neumorphic:active {
  box-shadow: inset 5px 5px 10px #a3b1c6, inset -5px -5px 10px #fff;
}
```

The press is lovely. The shadows move inside and the button sinks into the page.

**Where it fails:** finding it. The button and the page are the same colour, so there's no contrast between them at all. On a cheap screen, in sunlight, or with weaker eyesight, the button is a word floating on grey. The label itself is fine, at 5.9 to 1. It's the button that disappears. [See it](/library/neumorphic).

## Claymorphism

```buttons
clay
```

Soft, puffy, pressable. Like something from a toy box.

```css
.clay {
  padding: 12px 24px;
  border-radius: 20px;
  background: #9b7bff;
  color: #fff;
  font-weight: 700;
  box-shadow:
    inset -4px -4px 8px rgba(60, 20, 160, 0.35),
    inset 4px 4px 8px rgba(255, 255, 255, 0.5),
    8px 10px 18px rgba(110, 70, 220, 0.3);
}
```

A dark inner shadow on one corner and a light one on the other make it look blown up. The shadow underneath is coloured, not grey, so it feels like the light is passing through.

**Where it fails:** contrast, because it's usually done in pastels. White on this purple scores 3.2 to 1, under the usual 4.5 minimum for normal text. Go darker on the fill or use a dark label. [See it](/library/clay).

## Liquid Glass

```buttons
liquid-glass
```

Clear glass with bright edges that bend the light. It's Apple's, [announced in June 2025](https://www.apple.com/newsroom/2025/06/apple-introduces-a-delightful-and-elegant-new-software-design/), and on Apple's devices the system does the bending.

On the web you can get close. The middle stays almost clear, a ring around the rim gets a small blur and extra brightness, and thin bright lines sit on the top left and bottom right edges. It takes more code than the others, so the [full version is in the Library](/library/liquid-glass).

**The difference from glassmorphism:** frosted glass blurs everything behind it evenly. Liquid Glass leaves the middle clear and does its work at the edges.

**Where it fails:** everywhere a plain button would do. It needs a rich background and space around it.

## Which one would I use?

- **Over a photo, a video or a gradient:** frosted glass. It needs something behind it to frost.
- **For something playful,** like a kids' app or a game: clay, with a darker fill.
- **For one or two floating controls:** Liquid Glass.
- **For the main button on a page:** none of them. I'd use a [weighted button](/writing/css-button-that-feels-heavy), which has depth and stays readable on any background.

## Three rules if you use any of them

1. **Check it on the worst background,** not the best one. Scroll your brightest photo behind it.
2. **Give people a fallback.** Some switch on a setting to reduce transparency. Offer them a solid colour with `@media (prefers-reduced-transparency: reduce)`, which works in some browsers and is ignored by the rest.
3. **One material per page.** Glass next to clay next to flat looks like an accident.

Want to see where these came from? Here's [a short history of the button](/writing/history-of-ui-buttons).

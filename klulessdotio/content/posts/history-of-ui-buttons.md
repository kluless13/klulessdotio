---
title: "A short history of the button, from Windows 95 to Liquid Glass"
description: "Thirty years of interface buttons, rebuilt in CSS: bevels, Aqua, XP, the iPhone, flat design and glass. What changed, and what keeps coming back."
short: "Interface buttons have gone from bevels (Windows 95) to glass (Aqua, 2000), to gloss (Web 2.0), to nothing at all (iOS 7, 2013), and back to glass (Liquid Glass, 2025). Every swing is the same argument: should a button look like an object, or just like a word you can press?"
date: 2026-12-12
category: "Thinking"
---

Buttons on screens have swung between two ideas for thirty years: look like a real object, or look like nothing much at all. Windows 95 had bevels, Mac OS X had glass, iOS 7 removed the button completely, and in 2025 Apple brought the glass back.

I rebuilt 32 of them in CSS for my [Library](/library). Doing that teaches you more than looking at screenshots, because you find out exactly what each era was trying to fake.

## The short version

| Era | The idea | How it was done |
|---|---|---|
| Windows 95, 1995 | A raised block | Four hard lines |
| Mac OS 8, 1997 | A neater raised block | A soft grey face with a white edge |
| Aqua, 2000 | A drop of coloured glass | Two gradients and a glow |
| Windows XP, 2001 | Friendly plastic | Cream face, orange hover |
| Web 2.0, around 2006 | Shiny and impossible to miss | A hard split across the middle |
| iOS 7, 2013 | Just the word | Nothing |
| Material, 2014 | Paper above a page | Soft shadows |
| Liquid Glass, 2025 | Clear glass that bends light | Blur, bright edges |

## The bevel years

```buttons
bevel
platinum
```

[Windows 95](/library/bevel) had one rule: light from the top left, always. White and pale grey lines on the top and left, black and dark grey on the bottom and right. Press it and the lines swap sides, so the block looks pushed in.

Mac OS 8 arrived in [July 1997](https://en.wikipedia.org/wiki/Mac_OS_8) with a look called [Platinum](/library/platinum). Same idea, softer. My favourite detail is the default button: a heavy black ring around the one you get by pressing Return. You never had to guess.

## The buttons you wanted to lick

```buttons
aqua
traffic-lights
```

Then came [Aqua](/library/aqua). Apple showed it at Macworld in January 2000. The close, minimise and zoom buttons became [three drops of gel](/library/traffic-lights), and Steve Jobs told the crowd they looked so good you'd want to [lick them](https://www.salon.com/2000/01/26/aqua/).

Next to a grey bevel it must have looked like it came from another planet. The main button was a pill of blue glass, light passing through it, a glow along the bottom edge. Macs have gone flatter since, but the red, yellow and green dots are still there.

Windows answered with XP in 2001: [Luna](/library/luna), with its cream face and orange glow, and the green [start button](/library/luna-start). Then came Vista and Windows 7, with [Aero](/library/aero), glass that glows blue.

```buttons
luna
luna-start
```

## Everything gets shiny

```buttons
glossy-download
glossy-bar-button
gel-switch
bootstrap-2
```

By the mid 2000s the whole web wanted to look like that. The [glossy download button](/library/glossy-download) sums it up: big, green, with a hard line across the middle where the shine stops.

The early iPhone was full of it too, with [glossy bar buttons](/library/glossy-bar-button) and a [gel switch](/library/gel-switch). And in 2012, [Bootstrap 2](/library/bootstrap-2) gave everyone the same blue gradient button for free, so half the web wore it for a while.

## Then it all went flat

```buttons
text-button
raised
primer-green
blue-pill
shadcn-ui
```

In 2013, iOS 7 took the button away. [No background, no border, no shadow](/library/text-button). Just the word, in blue.

People still argue about it. The case for it was fair: everyone knew how to use a touchscreen by then, so why keep pretending it was made of glass? The case against was fair too. If a button looks like text, how do you know it's a button?

A year later Google's Material Design found a middle way. [Flat colour, but lifted off the page](/library/raised) by a shadow, like a piece of paper. You got the depth without the costume.

Most of the web settled there. [GitHub's green](/library/primer-green), [Apple's blue pill](/library/blue-pill) and the [shadcn/ui set](/library/shadcn-ui) are all descendants: flat colour, a small radius, barely any shadow.

## The comebacks

People kept trying to bring depth back.

- **Neumorphism, around 2020.** Buttons [pushed out of the surface](/library/neumorphic), the same colour as the page. Beautiful in a screenshot, hard to find on a real screen.
- **Glassmorphism, around the same time.** A [frosted pane](/library/frosted-glass) over colour.
- **Neo-brutalism, around 2021.** A joke about flat design that turned into a style: [thick border, hard shadow](/library/neo-brutalist).
- **Claymorphism, around 2022.** [Soft, puffy, pressable](/library/clay).

```buttons
neumorphic
frosted-glass
neo-brutalist
clay
```

Then in June 2025 Apple announced [Liquid Glass](https://www.apple.com/newsroom/2025/06/apple-introduces-a-delightful-and-elegant-new-software-design/), a see-through material that "reflects and refracts its surroundings". Twenty-five years after Aqua, the glass was back. This time the light bends for real, worked out live from whatever is behind it.

## What rebuilding them taught me

**Light direction is the whole illusion.** Every era with depth puts the light above. Break that and the button looks broken, even if you can't say why.

**The press matters more than the look.** The buttons I like most change shape when you push them. The flat ones mostly change colour.

**Gloss is bad for reading.** I measured the labels. White text on the glossy download button drops to 1.5 to 1 contrast at the lightest point, and on the XP start button to 2.2. The usual minimum today is 4.5. They leaned on dark text shadows to get by.

## Where it goes next

```buttons
weighted
```

I think the next few years belong to buttons that are mostly flat but have a real edge: a lip, a bit of light, a press you can feel. Enough object to know what it does, not so much that it's a costume. That's [where mine ended up](/library/mine).

If you want to make one, here's [how to build a button that feels heavy](/writing/css-button-that-feels-heavy).

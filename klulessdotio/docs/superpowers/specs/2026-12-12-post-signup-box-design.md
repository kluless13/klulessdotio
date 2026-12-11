# Signup box at the end of every post

Approved by Angad on 2026-12-12 (option A of three, drawn on the canvas "Signup box for 1tx.dev posts").

## Why

About 47 visitors a week, mostly to posts, and the email list has only Angad on it. Posts have no signup inside them: only the dismissible top strip and a footer link to /kit.

## What

A tinted box inside the reading sheet, right after the post's last paragraph, on every post at /writing/<slug>. Same look as the /kit form.

- Heading: "Get AI to do real work for you"
- Text: "My free starter kit shows you how in five short steps, with no code. I'll email you the link."
- Email field ("Your email") and the button "Send me the kit" with an arrow
- Small print: "You'll also get my occasional posts. One click to unsubscribe, any time."
- After sending: the kit's own sent state ("It's on its way.", the reader's address, the Promotions hint, "Try again").

Same wording on every post, Prediction markets and Inflation included (Angad's pick, knowing the 2026-11-09 note about not building email capture around prediction markets).

## Goals, non-goals, anti-goals

- Goal: one more way to join the list, where readers finish.
- Non-goal: per-topic giveaways (proposed separately, not built), sending new posts to the list.
- Anti-goal: a second signup flow. The box posts `kind: "kit"` to the existing `/api/subscribe`, so validation, rate limits, the honeypot, the Resend kit email and the list segment are all reused unchanged.
- Anti-goal: two forms on one post. A post with an available `download` keeps its download form and shows no kit box.

## Approaches considered

- A. In the post (chosen): inside the sheet, quiet, matches /kit.
- B. A note from Angad with the portrait, between the sheet and Related, wording by topic.
- C. A sky-blue starter kit card with the five steps, like the top strip.

## How

- `KitGate` takes optional `title`, `intro` and `note` props; /kit keeps its current copy as the defaults. The request, states, messages and sent state stay in one component.
- The gate and sent styles move out of `app/kit/kit.css` into `app/kit/gate.css`, imported by the kit layout and the post page, with the highlight colour the sent badge uses defined for the writing pages too.
- Phone: input and button stack, button full width; inputs stay 16px so iOS doesn't zoom.

## Left to the builder

Spacing inside the sheet, and the exact place of the CSS split.

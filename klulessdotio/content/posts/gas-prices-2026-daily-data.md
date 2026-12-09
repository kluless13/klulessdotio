---
title: "Gas prices jumped 30% in a month. What did daily data show?"
description: "US gas went from $3.10 to $4.04 a gallon in a month in 2026. What Truflation's daily gas index showed while the monthly CPI was still weeks away."
short: "US gas went from $3.10 a gallon on 26 February 2026 to $4.04 on 28 March, about 30% in a month. Our daily gas index showed every step on the day it happened, onchain. Here's what it showed, where prices are now, and why daily beats monthly when prices move fast."
date: 2026-12-09
category: "Inflation"
---

*I work at Truflation. Read this with that in mind.*

US gas went from $3.10 a gallon on 26 February 2026 to $4.04 on 28 March, a rise of about 30% in a month. Truflation's daily gas index showed every step of that climb on the day it happened, weeks before the monthly official numbers came out.

## The climb, day by day

The year started cheap. Our US gas index hit its 2026 low of $2.80 a gallon on 12 January. February averaged $3.04.

Then March happened.

| Date | Price per gallon |
|---|---|
| 12 January 2026 (low) | $2.80 |
| 26 February | $3.10 |
| 3 March | $3.25 |
| 8 March | $3.54 |
| 13 March | $3.73 |
| 18 March | $3.92 |
| 28 March | $4.04 |
| 21 May (2026 peak) | $4.60 |

From late February to 18 March, the price rose 15 to 29 cents every five days. By the end of March it was over $4. It kept going. April averaged $4.17, and the index peaked at $4.60 on 21 May.

![Truflation US gas index, 2026](images/truflation-gas-2026.png)

I'm not going to explain why prices moved. That's a different question, and it's outside this post. This one is about what the data showed, and when.

## Everyone was searching

People noticed fast. US Google searches for "gas prices" went from 135,000 in February to 2,240,000 in March. That's 16 times more in one month. Searches for "are gas prices going down" went from 2,400 to 49,500.

Those people wanted to know what was happening now. Not last month. Now.

## Daily data against monthly data

The official CPI comes out once a month, about two weeks after the month ends. January 2026's CPI, for example, was published on 13 February 2026.

So the official read on March, the month of the jump, came out on 10 April 2026. By then, anyone watching a daily index had already seen the whole climb, one day at a time.

A monthly number also flattens the shape. March's average was $3.76. That's true, and it hides almost everything. In early March the price was around $3.25. By the end of the month it was above $4. One average can't tell you which way things are heading, or how fast.

Daily data can. That's the point of it.

This isn't only true for gas. Our research paper on the Truflation US CPI, covering 2011 to February 2026, found it has a correlation of 0.955 with the official CPI, and moves ahead of it by about six weeks on average. The lead is longest when prices move fast. In the volatile stretch from January 2021 to June 2023, it was about 51 days.

## Numbers you can check, and that don't change

Every figure in this post comes from the public record. I read them from TRUF.NETWORK on 9 December 2026 with the public SDK. No API key. No account. Anyone can do the same.

Here's what sits behind that number:

- **Published onchain since 2021.** The gas index is a public data stream on TRUF.NETWORK.
- **Published numbers never change.** Every number is time-stamped and locked. Raw data is never overwritten, only added to. If you want to know what the index said on 13 March, you can look it up.
- **More than one source.** The gas index blends AAA, EIA, BLS and Numbeo. Our rule is at least three sources for every number, and no number relies on one provider.
- **Vetted providers.** Every provider passes 18 checks before we use it: a credibility test it must pass, then eight quality scores, reviewed every year.
- **Deep history.** The index runs daily back to 1993. For context, the 2022 peak was $5.03 on 14 June 2022. This year's peak, $4.60, was 43 cents below it.
- **Every state.** There's a gas index for each state too, available through our API.

That's the gas index. Across Truflation there are 500+ indexes built from 100M+ data points and 80+ providers.

## Are gas prices going down?

As of 9 December 2026: yes, down from the peak, but still well above a year ago.

- **Latest:** $3.64 a gallon on 9 December.
- **Against the peak:** down about 21% from $4.60 on 21 May.
- **Against a year ago:** up about 23% from $2.96 on 9 December 2025.
- **Against the January low:** still 84 cents higher than $2.80.

The fall wasn't a straight line. Here are the monthly averages:

| Month | Average | Month | Average |
|---|---|---|---|
| Dec 2025 | $2.91 | Jul 2026 | $4.04 |
| Jan 2026 | $2.85 | Aug 2026 | $4.15 |
| Feb 2026 | $3.04 | Sep 2026 | $4.39 |
| Mar 2026 | $3.76 | Oct 2026 | $4.41 |
| Apr 2026 | $4.17 | Nov 2026 | $3.99 |
| May 2026 | $4.53 | Dec 2026 (to the 9th) | $3.67 |
| Jun 2026 | $4.13 | | |

Prices eased in June and July, climbed again through October, then dropped in November and early December.

Will they keep falling? I can't tell you that, and this data alone can't either. What I can tell you is where they are today. The live number is on the [Truflation gas index page](https://truflation.com/marketplace/gasoline-index), updated daily.

## Gas markets on Predict

If you want to see what other people expect, [Predict](https://predict.truflation.com) has markets on gas prices.

Predict lists economic numbers only. Each market is a set of price ranges, and each range has its own price. Put them side by side and you see where the market thinks gas will land. Markets settle through signed attestations from TRUF.NETWORK, so anyone can check what a market settled on. Anyone can make markets too. The order book is open.

*(This is how the mechanism works, not advice on any trade.)*

If prediction markets are new to you, I wrote about [how they work](/writing/how-prediction-markets-work) and [whether they're accurate](/writing/are-prediction-markets-accurate).

## Where to find the number

- **Today's US gas price:** [truflation.com/marketplace/gasoline-index](https://truflation.com/marketplace/gasoline-index)
- **Gas markets:** [predict.truflation.com](https://predict.truflation.com)
- **What gas does to your own inflation rate:** our free [personal inflation calculator](https://truflation.com/calculator)

When gas moved 30% in a month, a daily index showed it every day. That's what it's for.

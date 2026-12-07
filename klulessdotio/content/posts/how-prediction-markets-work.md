---
title: "How do prediction markets work?"
description: "A contract pays $1 if something happens, so its price is the crowd's probability. How the money works, and what my data says about the prices."
short: "A prediction market sells yes-or-no contracts that pay $1 if the event happens. The price, in cents, is the crowd's probability. Final prices on Kalshi's economic markets land close to what happened, but most contracts end in NO, and a small group of traders does most of the work."
date: 2026-12-07
category: "Prediction markets"
---

A prediction market sells contracts on a yes-or-no question, like "Will the Fed cut rates in March?" Each contract pays $1 if the answer is yes and nothing if it's no, so its price in cents is the crowd's estimate of the probability: a contract trading at 70 cents says the market thinks it's about 70% likely.

Do the prices mean anything? On Kalshi's economic markets, mostly yes. In my data, when the final price said 80 cents, the event happened about 84% of the time. But most contracts end in NO, the prices only get sharp at the very end, and a small group of traders does most of the work.

## The short version

- **A contract is a bet on one question.** It pays $1 if yes, $0 if no.
- **The price is a probability.** 70 cents means about a 70% chance, by the crowd's estimate.
- **You trade against other people, not the house.** The exchange matches buyers and sellers and takes a fee.
- **You can sell before the end.** If the price moves your way, you can take the profit without waiting.
- **The market settles on a written rule.** When the result is known, YES contracts pay $1 and NO contracts pay nothing.
- **Do they work?** The final price is good. The price a day out, much less so. Details below, with links to each study.

## How the money works

Say a market asks "Will CPI come in above 3%?" and YES is trading at 30 cents.

If you buy one YES contract for 30 cents and CPI comes in above 3%, you get $1: a 70-cent profit. If it doesn't, you lose your 30 cents. Someone on the other side bought NO at 70 cents, and their outcome is the mirror of yours.

The 30 cents isn't set by anyone. It's the last price at which a buyer and a seller agreed. If new information makes YES look more likely, buyers pay more and the price rises. That's the whole idea: anyone who knows something can trade on it, and the price moves to reflect what they know.

The two biggest markets work this way with different plumbing. Kalshi is the regulated US exchange, with accounts in dollars. Polymarket started on crypto rails and is used around the world. The mechanics of a contract are the same on both.

## Do the prices actually work?

I pulled every trade and contract I could get from Kalshi and Polymarket to find out. The data is from December 2025. Here's what the data says, one study at a time.

**The final price is very good.** Across 686,272 trades on 2,906 settled Kalshi economic markets, the last price before close scored 0.063 on the Brier score, where 0 is perfect and 0.25 is a coin flip. Longshots are the weak spot. [The price is right. Who's doing the thinking?](/writing/are-prediction-markets-accurate)

**But it only gets good at the end.** Three in four trades land in the last six hours before a market closes, and a day out the price barely knows the answer. [How knowledge reaches the price](/writing/how-prediction-market-prices-move)

**Most contracts end in NO.** 72% of 161,638 settled contracts resolved NO. That's mostly how the questions are written, not a boring world: one golf tournament had 229 contracts and one winner. [Why most prediction markets end in NO](/writing/why-prediction-markets-resolve-no)

**Some markets work better than others.** Category doesn't change how a market works. It changes who turns up, and the Fed markets draw the crowd that makes prices sharp. [Which prediction markets work best?](/writing/which-prediction-markets-work-best)

## Who makes the money?

**A few people, mostly.** The top 1,000 Polymarket traders, less than half of one percent of the 248,000 in my data, took 62% of all the profit. The middle trader made $5. [Do the top traders know something, or are they just lucky?](/writing/are-top-prediction-market-traders-lucky)

**A good month means something.** Winners do tend to keep winning, but practice alone doesn't make people better pickers, and betting bigger after a win is where it goes wrong. [Do winning traders keep winning?](/writing/do-winning-traders-keep-winning)

**Specialists vs generalists.** My first result said generalists out-earned specialists 124 to 1. When I checked again, most of that gap was just trade size. [Do specialists or generalists win? I checked my own 124x](/writing/specialists-vs-generalists-in-prediction-markets)

## Why I care about them

Prediction markets are mostly known for elections and sports. I think the better use is economics: the Fed, inflation, jobs. Those are questions where a good probability is worth a lot to a lot of people, and where the markets in my data already work best.

The catch is the one the data keeps showing. A price is only as good as the people trading it, and most of the knowledge arrives late. Better markets need more people who know something to show up earlier.

## Before you trade

Prediction markets are real money, and in my data the profits go to very few people. If you want to try one, start small, read the settlement rules for every market before you buy, and treat it as a way to learn how probabilities feel, not a way to earn.

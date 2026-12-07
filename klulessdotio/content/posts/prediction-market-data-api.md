---
title: "Where can you get prediction market data through an API?"
description: "Polymarket and Kalshi both publish market data you can read for free. Here's which API gives you what, and the pipeline behind my research."
short: "Polymarket has three public APIs: Gamma for markets and events, a Data API for traders, positions and leaderboards, and the CLOB API for order books and prices. Its trades also live on the Polygon blockchain. Kalshi's own API gives you markets, events and outcomes without a key. For full trade history I used a paid service that covers both. Expect pagination, rate limits and a lot of checkpointing."
date: 2026-12-07
category: "Prediction markets"
---

Polymarket and Kalshi both publish market data you can read for free. Polymarket has three public APIs, for markets, traders and order books, and its trades are also recorded on the Polygon blockchain. Kalshi's own API gives you markets, events and outcomes without a key.

I built a data pipeline on these to write my prediction market research: about 248,000 Polymarket traders, 1.77 million Kalshi contracts and 686,272 Kalshi trades. Here's what each source is good for, and what I learned pulling from them. *API details are as of December 2025, when I built it. Check each platform's current docs before you build.*

## The short version

- **Polymarket Gamma API:** markets, events, categories and outcomes. Start here.
- **Polymarket Data API:** traders, positions, trades and leaderboards. The one for studying people.
- **Polymarket CLOB API:** live order books, prices and spreads. The one for trading tools.
- **On-chain data:** every Polymarket trade settles on Polygon, so you can also read it from the blockchain, directly or through subgraphs.
- **Kalshi API:** markets, events, series and outcomes, readable without a key. Full trade history took more work.
- **Plan for:** pagination, rate limits and restarts. A big pull takes hours or days.

## Polymarket: three APIs and a blockchain

Polymarket splits its data across three services. You'll usually need more than one.

**Gamma: what markets exist.** Gamma lists markets and the events that group them, with their questions, categories, dates and outcomes. If you want "every closed market in politics", this is where you start.

**The Data API: who traded what.** Positions, closed positions, trades, activity, holders and the leaderboards, by wallet. This is what made the trader research possible: who the top earners were, how much they made, and how their positions resolved. ([Lucky or skilled?](/writing/are-top-prediction-market-traders-lucky))

**The CLOB API: the order book.** CLOB stands for central limit order book. It gives you live bids, asks, midpoints and spreads. You need it if you're building anything that trades or watches prices in real time. Reading is open. Placing orders needs authentication.

**On-chain: the record underneath.** Polymarket settles on the Polygon blockchain, so every trade is public. You can query it through subgraphs, which index the blockchain into something you can search, or read token transfers for a wallet directly. Useful for checking the APIs against the source, and for things like deposits.

## Kalshi: open markets, harder trades

Kalshi's own API lets you read markets, events and series without an API key. You can filter by series, like the Fed decision or CPI markets, and by status, so "every settled Fed market" is one paged request. Each market comes with its result.

That was enough for the questions about outcomes. 72% of 161,638 settled contracts across both platforms resolved NO, for example. ([Why.](/writing/why-prediction-markets-resolve-no))

Trade-by-trade history was harder. For the accuracy study I needed every trade on 2,906 economic markets, with prices and times. When I built the pipeline, I got that from a paid service that collected trade history across both platforms. That service is being shut down, so check what Kalshi's own API offers now. ([What the trades showed.](/writing/are-prediction-markets-accurate))

## What I'd tell you before you start

**Everything is paged.** Most endpoints return 100 results at a time. Some use a page number, some a cursor. A big pull means thousands of requests. The Polymarket sports leaderboard alone went past 1.8 million rows.

**You will hit rate limits.** I saw limits of roughly 100 to 200 requests a minute. When you get a "too many requests" response, wait and try again, waiting longer each time.

**Save your progress.** Write down where you got to after every page. A pull that runs overnight will fail somewhere, and you want to restart from that page, not from zero.

**Check counts against each other.** Two APIs describing the same thing won't always agree. Compare totals across sources, and against the blockchain where you can, before you trust a number.

**Know what your sample is.** My Polymarket trader data came largely from leaderboards, which means it skews towards winners. That shaped every finding, and I say so in each post. The data you can reach decides the questions you can honestly answer.

## What you can build with it

- **Research,** like the posts in my [prediction markets series](/writing/how-prediction-markets-work): accuracy, who wins, why most markets end in NO.
- **Dashboards** that track prices on the questions you care about.
- **Alerts** when a market moves sharply.
- **Trading tools,** if you're prepared to handle authentication, fees and real money.

If you've never used an API, an AI coding agent is a realistic way in: describe what you want to pull, ask the agent to read the docs and write the fetcher, and check its numbers against the platform's own pages.

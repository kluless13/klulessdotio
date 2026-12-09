---
title: "What goes into the Truflation US inflation index?"
description: "The 12 categories and 2026 weights inside the Truflation US CPI, where its prices come from, and how it measures housing differently from the BLS."
short: "The Truflation US inflation index covers 12 spending categories, weighted to how Americans spend, with housing, transport and food the biggest. Every number has at least three sources, published values never change, and housing is measured from what people actually pay."
date: 2026-12-09
category: "Inflation"
---

*I work at Truflation. Read this with that in mind.*

The Truflation US inflation index is a daily measure of US consumer prices built from 12 spending categories, weighted to match how Americans spend. In 2026, housing (23.1%), transportation (19.8%) and food (15.2%) make up more than half of it, and every number in it has at least three sources behind it.

Its formal name is TruCPI-US. It draws on more than 15 million daily price observations from 30+ data providers, against about 80,000 sampled observations in the official CPI. It updates every day at 23:59 UTC, and the data goes back to January 2010. This post walks through what's inside: the categories, the weights, where the prices come from, and how housing works, because housing is where we differ most from the official CPI.

## The 12 categories and their 2026 weights

| Category | 2026 weight |
|---|---|
| Housing | 23.1% |
| Transportation | 19.8% |
| Food and non-alcoholic beverages | 15.2% |
| Health | 8.8% |
| Household durables and daily items | 7.1% |
| Utilities | 6.0% |
| Recreation and culture | 5.5% |
| Clothing and footwear | 3.8% |
| Others | 3.4% |
| Communications | 3.3% |
| Education | 2.3% |
| Alcohol and tobacco | 1.8% |

The weights come from the February 2026 factsheet. They add up to 100.1% because of rounding.

## How the weights are set

A weight says how much of a typical household's spending goes to that category. Get the weights wrong and the index measures someone else's life.

We set them by triangulating three kinds of data:

- **Transaction data**, which shows what people actually buy.
- **Census data**, which shows who the households are.
- **Expenditure surveys**, which show how spending splits across categories.

Then we cross-check the result with third-party data.

Spending habits change, so the weights change too. We reweight every February. The table above is the 2026 set.

## Where the prices come from

The index is part of a suite of 20+ CPI indexes, four levels deep: headline, category, component and single item. Each level is built from prices that data providers collect from real transactions and listings.

Some of the partners named in our methodology:

- **Retail and scanner data:** NielsenIQ, GfK, Kantar, Amazon, Walmart
- **Housing:** Zillow, Trulia, CoreLogic, Real Capital Analytics, the MRI (Marginal Rent Inflation) Index, Penn State University
- **Energy and fuel:** the EIA, OPIS, AAA
- **Cars:** J.D. Power, CarGurus
- **Travel:** Trivago, Hilton, Hyatt
- **Other:** Insurify, Numbeo, Yahoo

That's not the full list.

Three rules apply to every source:

1. **At least three sources for every number.** No number relies on one provider. If one source breaks, the number doesn't.
2. **Each source is weighted** by its coverage, how its data is collected and how much data it has.
3. **Every provider is vetted against 18 criteria before use.** A 10-question credibility check comes first, pass or exit. Then 8 quality dimensions, each scored 0 to 100, give the provider a tier from AA to C. Tiers are reviewed every year. There's more on our [data advantage page](https://truflation.com/data-advantage).

## Housing, owned: what owners actually pay

Housing is the biggest category, so how you measure it moves the whole index.

The official CPI uses Owners' Equivalent Rent. It's a survey estimate of what owners would pay to rent their own home. Nobody actually pays it.

We model what owners actually pay. The inputs:

- **Home values,** for both new and existing homes.
- **Typical down payments.** First-time buyers make up 32% of purchases and put 8% down. Repeat buyers make up 68% and put 19% down.
- **Live mortgage rates.** The 30-year and 15-year fixed rates from Freddie Mac.

So when home prices or mortgage rates move, the cost of owning moves in our index. That's what an owner feels when they buy or refinance.

## Housing, rented: new leases and renewals

Rent has a quirk. Someone signing a new lease and someone renewing an old one can face very different prices in the same month.

We track the two separately. Here's why it matters. In 2021 to 2022, new-lease rents jumped more than 15% in many cities, while renewals rose 4% to 6%. The official CPI took several months to show it.

From mid-2026, the rented-dwellings data comes from Zillow, Apartment List, Numbeo and Penn State. Together that's about 8.6 million rental records a month.

## When a source goes away

Sources change. Here's what happens when one does.

Redfin discontinued its rent index, so in 2026 we removed it as a source. That change went through the CPI Governance Board, like every material change does:

- The board has a quorum rule and needs 70% approval.
- Every change needs a parallel-run impact analysis first.
- The minutes are published.

For the Redfin removal, the board's backtest put the effect on headline inflation at +0.0014 percentage points on average. That's tiny. I find it reassuring for a different reason: it shows the change was measured before it was made, and the result is on the record.

## What the index doesn't do

Some things we leave out on purpose:

- **No smoothing.** If prices jump, the index jumps. We don't average the move away.
- **No imputation.** We don't fill missing prices with estimates.
- **No hedonic quality adjustment.** We don't adjust a price because the product got better or worse.

This is part of why the index reacts fast. It's also why the number is easier to audit: what you see is what the prices did.

## Frozen values

Every number we publish is time-stamped and locked. The methodology calls these frozen values. Raw data is never overwritten, only added to.

There's a second dataset, called unfrozen values. These are updated when late or better source data arrives, so their history can change. They go to subscribing customers alongside the frozen series, for research. Everything on the dashboards is frozen.

The practical point: if you used yesterday's number in a model, a report or a contract, it's still yesterday's number tomorrow.

## The schedule

| What | When |
|---|---|
| Index update | Every day, 23:59 UTC |
| New or removed providers | Monthly, on the 15th, after a parallel run |
| Preliminary CPI estimate for enterprise clients | The 25th of each month |
| Reweighting | Every February |
| History | From January 2010 |

The official CPI, for comparison, comes out monthly, about two weeks after the month ends.

## How it lines up with the official CPI

The methods differ, but the two move together. From January 2011 to February 2026, the correlation with the official CPI year on year was 0.955. It peaks at 0.962 when Truflation is shifted forward 41 days, a lead of about six weeks on average. In calm periods the lead is shorter, about 10 to 15 days. In volatile ones it's 50+ days. Academics at Penn State and the Stockholm School of Economics have validated the methods, and the methodology has been public from day one.

I wrote more about the differences in [What is Truflation, and how is it different from the CPI?](/writing/what-is-truflation)

The live index, with every category, is on the [Truflation US inflation rate page](https://truflation.com/marketplace/us-inflation-rate).

---
title: "What is Truflation, and how is it different from the CPI?"
description: "Truflation publishes a daily US inflation index built from real prices. How it works, how it differs from the official CPI, and where to find the numbers."
short: "Truflation publishes a daily US inflation index built from real prices, with at least three sources behind every number and published values that never change. The official CPI comes out once a month from about 80,000 sampled prices. Here's what that difference means."
date: 2026-12-09
category: "Inflation"
---

*I work at Truflation. Read this with that in mind.*

Truflation publishes a US inflation index that updates every day, built from real prices with at least three sources behind every number. The official CPI comes out once a month, about two weeks after the month ends, and is built from about 80,000 sampled price observations.

## What Truflation is

Truflation is an economic data company. We publish 500+ indexes built from 100M+ data points and 80+ data providers. The best known is the Truflation US CPI, a daily measure of US inflation with data back to January 2010.

Around it sit 20+ CPI indexes, four levels deep: headline, category, component and single item. So when the headline moves, you can see which items moved it.

## Daily, not monthly

The Truflation US CPI updates every day at 23:59 UTC.

The official CPI, from the Bureau of Labor Statistics (BLS), is monthly and arrives about two weeks after the month ends. January 2026's CPI was published on 13 February 2026.

Here's what that looks like on a real day. On 9 December 2026, the latest official CPI was for October. November's comes out on 10 December. The Truflation US CPI already had a reading for 8 December: 2.87% year on year.

Gaps matter too. October 2025 has no official CPI reading at all, because the government shutdown disrupted data collection. Truflation's daily series has a value for every day of that month.

## Real prices, from many sources

The official CPI samples about 80,000 price observations. The Truflation US CPI draws on more than 15 million daily price observations from 30+ data providers that see real transactions and listings, then combines them. (Across all 500+ indexes, Truflation works with 80+ providers.)

Our rules:

- **At least three sources for every number.** No number relies on one provider. Each source is weighted by its coverage, how the data is collected and how much data it has.
- **Every provider is vetted against 18 criteria before we use it.** First a 10-question credibility check, pass or exit. Then 8 quality dimensions, each scored 0 to 100, which give the provider a tier from AA to C. We review every tier each year. The full process is on our [data advantage page](https://truflation.com/data-advantage).
- **No smoothing, no imputation and no hedonic quality adjustment.** We don't average away jumps, fill missing prices with estimates, or adjust prices for changes in quality.

Some of the data partners named in our methodology: NielsenIQ, GfK, Amazon, Walmart, Zillow, Trulia, CoreLogic, the EIA, OPIS, AAA, J.D. Power, CarGurus, Kantar and Penn State University. That's not the full list.

## Published numbers never change

Every number we publish is time-stamped and locked. The methodology calls these frozen values. Raw data is never overwritten, only added to.

That matters if you build anything on top of the data. A contract, a model or a backtest needs the number you saw yesterday to still be the number tomorrow.

We've published onchain since 2021.

## Who checks the method

The methodology has been public from day one. Academics at Penn State and the Stockholm School of Economics have validated our methods.

Changes go through a CPI Governance Board. It approves every material change, it has a quorum rule and a 70% approval threshold, and every change needs a parallel-run impact analysis first. The minutes are published.

Here's a real example. Redfin discontinued its rent index, so in 2026 we removed it as a source. The board looked at a backtest first. The effect on headline inflation was +0.0014 percentage points on average. The point is the process: the change was measured and approved in the open.

## Does it track the official CPI?

Yes, closely, and it tends to move first.

Our paper "Truflation as a Leading Indicator of the Official BLS CPI" (April 2026) covers January 2011 to February 2026:

- **Correlation with the official CPI, year on year: 0.955.**
- **It peaks at 0.962 when Truflation is shifted forward 41 days.** That's a lead of about six weeks on average.
- **In the volatile stretch from January 2021 to June 2023, the lead was about 51 days** (correlation 0.968).
- **In calmer times, the lead is shorter:** about 10 to 15 days.

The lead is longest when inflation moves fast, which is exactly when you need it.

We also publish a forecast of each official CPI print the day before it comes out, and keep every past call public on the [T-1 page](https://truflation.com/t-1). Since it launched in November 2022, the average miss has been about 0.07 percentage points.

Raoul Pal has said publicly that he uses Truflation as a proxy for where inflation will be in a couple of months.

## Housing: the biggest difference

Housing is the largest category in our index, 23.1% in 2026. It's also where we differ most from the official CPI.

**Owned homes.** The official CPI uses Owners' Equivalent Rent: a survey estimate of what owners would pay to rent their own home. We model what owners actually pay. That means home values for new and existing homes, typical down payments, and live 30- and 15-year fixed mortgage rates from Freddie Mac.

**Rented homes.** We track new leases and renewals separately. In 2021 to 2022, new-lease rents jumped more than 15% in many cities while renewals rose 4% to 6%. The official CPI took several months to show it.

## Truflation vs the official CPI

| | Truflation US CPI | Official CPI (BLS) |
|---|---|---|
| How often | Daily, at 23:59 UTC | Monthly, about two weeks after the month ends |
| Prices | 15M+ daily price observations from 30+ providers, at least three sources per category | About 80,000 sampled price observations |
| Owner housing | What owners pay: home values, down payments, live mortgage rates | Owners' Equivalent Rent, a survey estimate |
| Rent | New leases and renewals tracked separately | Showed the 2021 to 2022 rent jump months later |
| Gaps | A value for every day, including October 2025 | No reading for October 2025 |
| Changes to published numbers | None: published values are frozen | Unadjusted figures stand, but seasonally adjusted figures are recalculated every year |
| Where it lives | truflation.com, the API, and onchain since 2021 | BLS monthly release |

## More than one inflation number

Inflation is one of 500+ indexes. A few that people use:

- **Eggs.** Eggsflation tracks the US price of a dozen eggs, daily. It peaked at $7.75 on 3 March 2025. On 9 December 2026 it was $2.92.
- **Gas.** Dollars per gallon, daily, back to 1993, with an index for every state.
- **Electricity.** Residential, commercial and industrial, national and for every state.
- **Rent.** New leases and renewals, from about 8.6 million rental records a month.

We also run free [personal inflation](https://truflation.com/calculator), salary and savings calculators, and the Dove Hawk Index, which scores every FOMC statement and Fed speech from 0 (dovish) to 100 (hawkish).

Two more things sit next to the data:

- **[Predict](https://predict.truflation.com)** is a prediction market for economic numbers only: inflation, gas and egg prices, the Big Mac Index, staking rates and company earnings. If prediction markets are new to you, start with [how prediction markets work](/writing/how-prediction-markets-work).
- **TRUF.NETWORK** is a SQL-native network for economic data and prediction markets, built by the team behind Truflation. Anyone can read its public streams.

## The short answer, again

The official CPI is the benchmark, and it isn't going anywhere. Truflation is what you check between releases: daily, from real prices, with at least three sources per number, numbers that never change, and a record you can test against the official figures.

The live number is on the [Truflation US inflation rate page](https://truflation.com/marketplace/us-inflation-rate).

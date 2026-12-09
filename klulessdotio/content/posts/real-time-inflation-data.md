---
title: "Where can you get real-time inflation data?"
description: "The official CPI is monthly and weeks late. Where to get inflation data every day: Truflation's index, its API, and onchain streams anyone can read."
short: "The official CPI is monthly and arrives two weeks after the month ends. For a daily number, Truflation publishes a US inflation index that updates every day, plus 500+ other indexes, on its website, through an API and onchain on TRUF.NETWORK, where you can read it with no API key."
date: 2026-12-09
category: "Inflation"
---

*I work at Truflation. Read this with that in mind.*

For a daily US inflation number, Truflation publishes an inflation index that updates every day at 23:59 UTC, along with 500+ other economic indexes, on truflation.com, through an API and onchain on TRUF.NETWORK. The official CPI from the Bureau of Labor Statistics is the benchmark, but it comes out once a month, about two weeks after the month ends.

Those aren't the only options. Here's an honest map, and then the case for the one I work on.

## The main sources

| Source | How often | What you get |
|---|---|---|
| Official CPI (BLS) | Monthly, about two weeks after the month ends | The official benchmark |
| Cleveland Fed inflation nowcast | Every business day | A model estimate of this month's official CPI and PCE, built mainly from oil and gas prices and past inflation |
| Truflation | Daily | A US inflation index from real prices, 20+ CPI indexes, 500+ indexes in all, a forecast of each official print |

The official CPI is the number contracts, wages and policy refer to. Nobody should pretend otherwise. A nowcast estimates what that official number will be. Truflation measures prices directly, every day.

## What "the current inflation rate" means on a given day

About 33,100 people a month search "current inflation rate", and 22,200 search "inflation rate today". What they find depends on the source.

Take 9 December 2026:

- The latest official CPI was for **October**. November's comes out on 10 December.
- The Truflation US CPI already had a reading for **8 December**: 2.87% year on year.

Then there are gaps. October 2025 has no official CPI reading, because the government shutdown disrupted data collection. Truflation has a value for every day of that month.

## Why daily matters

Prices don't wait for the release calendar. The 2026 gas spike shows it.

Our US gas index, in dollars per gallon:

| Date | Price |
|---|---|
| 12 January 2026 (low) | $2.80 |
| 26 February | $3.10 |
| 13 March | $3.73 |
| 28 March | $4.04 |
| 21 May (2026 peak) | $4.60 |
| 9 December | $3.64 |

That's up about 30% from late February to late March. A daily series showed it as it happened. A monthly number shows it weeks later.

The same pattern holds for headline inflation. From January 2011 to February 2026, the Truflation US CPI correlated 0.955 with the official CPI, peaking at 0.962 with a 41-day lead. In the volatile stretch from January 2021 to June 2023, the lead was about 51 days. In calm times it's shorter, about 10 to 15 days. The lead is longest when inflation moves fast, which is when you need it.

## Detail, not just a headline

A single inflation figure tells you that prices moved. It doesn't tell you which ones. We publish 20+ CPI indexes, four levels deep: headline, category, component and single item.

Beyond CPI, some of the indexes people use:

- **Gas:** daily, back to 1993, blending AAA, EIA, BLS and Numbeo. There's an index for every state (API only).
- **Eggs:** the US price of a dozen eggs, daily. It peaked at $7.75 on 3 March 2025 and was $2.92 on 9 December 2026.
- **Rent:** new leases and renewals tracked separately, from about 8.6 million rental records a month (API only).
- **Electricity:** residential, commercial and industrial, national and for every state. These follow EIA data, so they're monthly (API only).

## Numbers you can build on

Real-time data is only useful if you can trust it later. Our rules:

- **At least three sources for every number.** No number relies on one provider.
- **Every provider is vetted against 18 criteria,** tiered from AA to C and reviewed every year. Details are on the [data advantage page](https://truflation.com/data-advantage).
- **Published numbers never change.** Every number is time-stamped and locked.
- **A governance board approves every material change,** after a parallel-run impact analysis. The minutes are published.

## A forecast for the official print

If what you really want is the next official number, we publish that too. The day before each BLS CPI release, Truflation posts the number it expects, and keeps the full record of past calls public on the [T-1 page](https://truflation.com/t-1). We do the same for PCE.

The record:

- **Average miss since launch in November 2022:** about 0.07 percentage points.
- **Getting better as partners were added:** from 0.14 in 2023 to 0.07 in 2025, half the error.
- **Quarterly forecasts:** off by about 0.1 percentage points on average.

Pro users see the forecast 48 hours early.

## How to get the data

There are three ways in:

1. **The website.** The live US number is on the [US inflation rate page](https://truflation.com/marketplace/us-inflation-rate). There are free [personal inflation](https://truflation.com/calculator), salary and savings calculators too.
2. **The API.** Every index, including the state gas, rent and electricity series, is available through the API. Plans and access are on the [API pricing page](https://truflation.com/pricing/api).
3. **Onchain, on TRUF.NETWORK.** The US CPI, gas and egg indexes are public streams. Anyone can read them, with no API key and no account.

## Reading it straight from TRUF.NETWORK

Here's the third option in practice. This reads our daily US gas index from TRUF.NETWORK mainnet with the public SDK (`npm install @trufnetwork/sdk-js ethers`):

```js
import { NodeTNClient, StreamId, EthereumAddress } from "@trufnetwork/sdk-js";
import { Wallet } from "ethers";

const wallet = Wallet.createRandom(); // only signs the read, never funded
const client = new NodeTNClient({
  endpoint: "https://gateway.mainnet.truf.network",
  signerInfo: { address: wallet.address, signer: wallet },
  chainId: "tn-v2.1",
});

const gas = {
  streamId: StreamId.fromString("st908370bca6840a648f48e7346f7c61").throw(),
  dataProvider: EthereumAddress.fromString("0xdf86031577553d0ccf07151181aba8ea2453dd6b").throw(),
};
const records = await client.loadAction().getRecord({ stream: gas, from: 1735689600 });
```

This ran on 9 December 2026 and returned 708 daily gas readings since 1 January 2025.

A few notes:

- **The wallet is throwaway.** It signs the read request and never holds funds.
- **`from` is a Unix timestamp.** 1735689600 is 1 January 2025.
- **Swap the stream ID for other indexes.** The US CPI is `st1e321de22ece39a258bc2588dd2871` and the egg index is `stf6584cf470744723c90130130cb7db`, from the same data provider.
- **Results can be verified anywhere.** A TRUF.NETWORK validator can sign a query result, and any EVM chain can check the signature with `@trufnetwork/evm-contracts`.

That last point is why the same data can settle contracts. It's what [Predict](https://predict.truflation.com), our prediction market for economic numbers, is built on. If that's new to you, start with [how prediction markets work](/writing/how-prediction-markets-work).

## So, where should you look?

Use the official CPI for the official number. Use Truflation when you need to know what prices are doing now: daily, from real prices, with at least three sources per number, broken down to single items, with numbers that never change and a forecast record you can check.

The live number is on the [Truflation US inflation rate page](https://truflation.com/marketplace/us-inflation-rate).

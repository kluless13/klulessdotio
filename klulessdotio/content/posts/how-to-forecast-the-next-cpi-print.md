---
title: "How do traders forecast the next CPI print?"
description: "How traders estimate the next CPI print before it lands: daily price data, nowcasts and Truflation's T-1 forecast, with its public track record."
short: "Traders start with the consensus and nowcasts, then look for data that sees prices first. Truflation tracks the basket daily, has led the official CPI by about 41 days on average, and publishes its call the day before each release, with every past call public."
date: 2026-12-09
category: "Inflation"
---

*I work at Truflation. Read this with that in mind.*

Traders forecast the next CPI print by starting from the analyst consensus, checking it against nowcasts, and then looking for data that sees prices move before the government does. Truflation's daily US CPI is built for that last step: it has led the official number by about 41 days on average, and the day before every release we publish the number we expect, with every past call public.

That's the short version. Here's how the pieces fit.

## What the CPI report is

The Consumer Price Index is the US government's monthly measure of how much prices changed. The Bureau of Labor Statistics publishes it about two weeks after each month ends. January 2026's CPI, for example, came out on 13 February 2026.

The next release is on 10 December 2026, for November. As I write this, the newest official number is still October's.

## Why it moves markets

Inflation feeds into anything priced off interest rates. The Fed watches it when it sets rates. Bond yields react to it. So do stocks, the dollar, and everything else that depends on where rates are going.

But markets don't really move on the number. They move on the gap between the number and what everyone expected. That's why the forecast matters as much as the print. If you know what the market expects, and you have a better read on the real number, you know which way the surprise is likely to go.

## The usual inputs

Most CPI forecasts start from the same few places:

- **The consensus.** Economists each publish an estimate, and the middle of those becomes the number the market is priced for.
- **Nowcasts.** Statistical models that update the estimate as new data arrives during the month, like weekly gas prices.
- **The components.** Forecasters build the headline up from its pieces: shelter, energy, food, cars. Each piece has its own habits.

All of these are useful. But most of them lean on official data, or on models trained on it. And official data is monthly and late. You end up forecasting a slow number with other slow numbers.

## The case for daily data

This is where we come in. The Truflation US CPI tracks the basket every day. It updates at 23:59 UTC, and the data goes back to January 2010. Every number has at least three sources behind it, and no number relies on one provider.

So when the BLS publishes November's CPI on 10 December, we'll already have seen every day of November, and the first week of December too.

The real question is whether the daily number tells you where the official one is going. We checked. Our paper, "Truflation as a Leading Indicator of the Official BLS CPI", compared the two from January 2011 to February 2026.

| Measure | Result |
|---|---|
| Correlation with the BLS CPI, year on year | 0.955 |
| Correlation with Truflation shifted forward 41 days | 0.962 |
| Average lead | about 41 days, roughly six weeks |
| Lead from January 2021 to June 2023, a volatile stretch | about 51 days (correlation 0.968) |
| Lead in calm periods | about 10 to 15 days |

That last row matters. In calm times the lead is short: about 13 days in 2020, and 13 to 16 days since mid-2023. When inflation moves fast, the lead stretches past seven weeks. That's when a forecast is worth the most, and that's when daily data is furthest ahead.

Why does it lead? Partly because it's daily. Partly because of what it measures. Take housing, the biggest piece of the basket.

- **Rent.** We track new leases and renewals separately. In 2021 and 2022, new-lease rents jumped more than 15% in many cities while renewals rose 4% to 6%. The official CPI took several months to show it.
- **Owners.** We model what owners actually pay, from home values, typical down payments and live mortgage rates from Freddie Mac. The official CPI uses a survey estimate of what owners would pay to rent their own home.

Raoul Pal has said he uses Truflation "as a good proxy for where inflation is going to be". That's the use case in one line.

## T-1: our call, the day before

A leading indicator is good. A number you can check is better.

The day before every BLS CPI release, we publish [T-1](https://truflation.com/t-1): the number we expect. We do the same for PCE. And we keep the full record of past calls public, so you don't have to take my word for any of this. You can line up every call against the actual print yourself.

Here's how it has done:

- **Since launch in November 2022,** T-1 has been off from the actual BLS CPI by about 0.07 percentage points on average.
- **It has got better as we added data partners.** The average miss halved, from 0.14 points in 2023 to 0.07 in 2025.
- **Quarterly forecasts,** which look further ahead, are off by about 0.1 percentage points on average.

There are two earlier looks for people who need them:

- **Pro users** see the forecast 48 hours before the release, not 24.
- **Enterprise clients** get a preliminary CPI estimate on the 25th of each month, weeks before the official number comes out.

## See what's driving the number

A headline forecast tells you where. It doesn't tell you why.

Our CPI suite has 20+ indexes, four levels deep: headline, category, component and item. The headline splits into 12 categories. Three of them carry most of the weight:

| Category | Share of the 2026 basket |
|---|---|
| Housing | 23.1% |
| Transportation | 19.8% |
| Food and non-alcoholic beverages | 15.2% |

From there you can drill down to single items, like a gallon of gas or a dozen eggs.

This helps when you forecast. If the headline is rising, you want to know whether it's gas, rent or groceries, because they behave differently. A gas spike can turn around in weeks. Rent moves slowly and sticks.

The live headline and its categories are on our [US inflation page](https://truflation.com/marketplace/us-inflation-rate).

## Reading the market's range

One more input I like: what people with money on the line think.

[Predict](https://predict.truflation.com) is our prediction market for economic numbers, and it lists US, UK and Argentina inflation markets. They're priced as ranges, and each range has its own price. Put the prices side by side and you see the market's whole view: where it thinks the number will land, and how much weight it puts on a surprise either way.

That's different from a consensus. A consensus gives you the middle. A range market gives you the shape. If you're new to these, I wrote about [how prediction markets work](/writing/how-prediction-markets-work) and [whether they're accurate](/writing/are-prediction-markets-accurate).

*(This is how the mechanism works, not advice on any trade.)*

## Putting it together

If I were forecasting the next print, I'd go in this order:

1. Note the consensus. That's what the market expects.
2. Check where our daily CPI and its categories have gone since the last official reading.
3. Read [T-1](https://truflation.com/t-1) the day before, next to the record of past calls.
4. Look at the ranges on Predict to see how sure the market is.

The next CPI report is on 10 December 2026. T-1 goes up the day before, as it does every month.

---
title: "Why is the official inflation number always a month late?"
description: "Why the official CPI arrives about two weeks after the month ends, what the wait costs you, and how a daily inflation index fills the gap."
short: "The government collects prices once a month, by survey, and publishes about two weeks after the month ends. On 9 December 2026 the newest official CPI was for October. Truflation's daily CPI read 2.87% on 8 December, and a published Truflation number never changes."
date: 2026-12-09
category: "Inflation"
---

*I work at Truflation. Read this with that in mind.*

The official US inflation number is late because the government collects prices once a month, by survey, and publishes about two weeks after the month ends. On 9 December 2026, the newest official CPI is for October, and November's doesn't come out until 10 December.

That gap catches out more than people. On 7 December I asked ChatGPT how much prices had risen since 2020. It answered from "the latest available October 2026 data". It wasn't wrong. That really was the newest official number. But October had been over for five weeks.

If you search "what is inflation right now", that's the problem in one example. The official answer is always about a month that already ended.

## How the official CPI gets made

The Consumer Price Index comes from the Bureau of Labor Statistics. The process is careful, and careful takes time.

- **It's monthly.** Prices are collected through the month, and the month is reported as one number.
- **It's a sample.** The official CPI uses about 80,000 sampled price observations.
- **It's published about two weeks after the month ends.** January 2026's CPI, for example, came out on 13 February 2026.

Put those together and you get the lag. On release day, the newest prices in the number are about two weeks old, and the middle of the month it covers is about four weeks back. Then that number stays the newest one for another month. Just before the next release, the latest official CPI describes prices from about two months earlier.

So "a month late" is actually generous.

## Housing makes it slower

Housing is the biggest part of most people's budget, and it's the hardest part to measure fast.

**For homeowners,** the official CPI uses Owners' Equivalent Rent. It's a survey estimate of what owners would pay to rent their own home. Nobody actually pays that number, and it moves slowly.

**For renters,** the gap shows up between new leases and renewals. In 2021 and 2022, new-lease rents jumped more than 15% in many cities while renewals rose 4% to 6%. The official CPI took several months to show it.

Rent changes reach the official number gradually, as leases come up. That's a real feature of how rent works. It also means the official CPI is the last place you'll see a housing turn.

## The month that has no number

Here's the strangest part. October 2025 has no official CPI reading at all.

A government shutdown disrupted data collection, and the month was never published. On FRED, the St. Louis Fed's data site, the CPIAUCSL and CPIAUCNS series both skip it. They go from September 2025 straight to November. Our paper comparing Truflation with the official CPI notes that shutdowns in October 2025 and January 2026 both disrupted official data collection and reporting.

Truflation's daily US CPI has a value for every day of October 2025. Our sources kept reporting, so we kept publishing.

That's a good test of any inflation measure: does it still work when the government doesn't?

## What daily data gives you

The Truflation US CPI tracks the basket every day and updates at 23:59 UTC. It read **2.87% on 8 December 2026**. The live number is on our [US inflation page](https://truflation.com/marketplace/us-inflation-rate).

Here's how the two compare as processes:

| | Official CPI | Truflation US CPI |
|---|---|---|
| How often | Monthly | Daily, at 23:59 UTC |
| When you see it | About two weeks after the month ends | The same day |
| Prices | About 80,000 sampled observations | At least three sources for every number |
| Owner housing | Survey estimate of what owners would pay in rent | Modelled from home values, down payments and live mortgage rates |
| October 2025 | No reading | A value for every day |
| History | Decades | Daily from January 2010 |

Three things make the daily number worth using.

### It's early

We compared our CPI with the official one from January 2011 to February 2026. The correlation was 0.955, and it peaked at 0.962 when Truflation was shifted forward 41 days. That's a lead of about six weeks on average.

The lead changes with the weather. In calm periods it's about 10 to 15 days. From January 2021 to June 2023, when inflation was moving fast, it was about 51 days. The lead is longest exactly when you need it most.

The day before each official release, we also publish [T-1](https://truflation.com/t-1), the number we expect. Since November 2022 it's been off by about 0.07 percentage points on average, and every past call is public. I wrote more about that in [how traders forecast the next CPI print](/writing/how-to-forecast-the-next-cpi-print).

### It doesn't change after the fact

Every published Truflation number is time-stamped and locked. The methodology calls them frozen values. Raw data is never overwritten, only added to. And we've published onchain since 2021, so anyone can check what we said and when.

If you quote our number today, it will say the same thing next year.

### It's built to be checked

- **Sources:** at least three for every number. No number relies on one provider.
- **Providers:** every one is vetted against 18 criteria before we use it, and reviewed every year.
- **Method:** public from day one. Academics at Penn State and the Stockholm School of Economics have validated it.
- **Changes:** a CPI Governance Board approves every material change, after a parallel run, and the minutes are published.
- **No smoothing:** no imputation and no hedonic quality adjustment. You see what prices did.

## So which number should you use?

Both, for different jobs.

The official CPI is the number most contracts, headlines and markets refer to. It isn't going anywhere, and I'm not saying ignore it.

But if your question is "what's happening to prices now", the official answer is weeks old by design. A daily index answers the question you're actually asking.

That matters for everyday decisions too. If you're checking whether your raise is keeping up with inflation, or working out your own personal inflation rate, you want today's prices, not October's.

The next official CPI is out on 10 December 2026, for November. Ours will update again tonight.

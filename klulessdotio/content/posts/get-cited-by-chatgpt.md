---
title: "How do you get a personal site cited by ChatGPT?"
description: "Answer the question in two sentences, put a number and a source near the top, and keep pages easy for AI to read. My baseline: in none of 74 results."
short: "Title each page with the question people ask and answer it in the first two sentences. Put a statistic and a cited source near the top. Let AI crawlers in, and give them a sitemap, an llms.txt file and plain-text copies. Then measure: I checked 74 results for under a dollar, and 1tx.dev appeared in none of them. That's the baseline."
date: 2026-12-07
category: "AI and building"
---

Answer real questions plainly, near the top of the page, with a number and a source, and make every page easy for AI crawlers to read. AI answer engines quote pages that give a direct, checkable answer, and they can only quote what they can reach.

I can't yet tell you it works for this site. On 5 December 2026 I checked 74 AI answers and search results for the questions I write about, and 1tx.dev appeared in none of them. This post is what I changed, how I measured it, and the baseline I'll check against in February.

## The short version

- **Title each page with the question people ask,** and answer it in the first two sentences.
- **Put a statistic and a cited source near the top.** A Princeton-led study found this kind of change raised visibility in AI answers by [up to 40%](https://arxiv.org/abs/2311.09735).
- **Let AI crawlers in,** and give them a sitemap, an llms.txt file and plain-text copies of your pages.
- **Write from first-hand experience.** In my checks, ChatGPT cites personal blogs when they're the ones with a real answer.
- **Measure it.** Ask the AI tools your questions, record who they cite, and ask again in two months.

## Who ChatGPT cites now

Before changing anything, I wanted to know who gets cited for the questions I write about. Here's what I found:

- **For Claude Code comparisons,** ChatGPT cited personal developer blogs, like danecando.dev, emilkowal.ski and danielmiessler.com, not just big publications.
- **For "agentic engineering",** Google's AI Overview cited addyosmani.com and simonwillison.net, two personal sites.
- **For "are prediction markets accurate",** ChatGPT cited only academic journals. My post on exactly that question, with data from 686,272 trades, wasn't cited.

The first two are the encouraging part. A personal site can get in when it has the clearest first-hand answer. The third is the work to do: my post had the data, but it opens with a story, and the key number only arrives after it.

## What makes a page easy to quote

**The question is the title.** People ask AI tools full questions, so the page should be titled with the question and answer it immediately. Most of my older posts open with a story. Good for readers who arrived on purpose, bad for a machine scanning for an answer.

**The answer is in the first two sentences.** Then a short-version list. An AI tool should get 90% of the answer from the top third of the page.

**A number and a source near the top.** The GEO study, by researchers from Princeton and others, tested changes to web pages and measured how often AI answers used them. Adding statistics, quotations and citations to sources did the most good. Keyword stuffing did nothing useful.

**First-hand evidence.** "Here's what I found in 686,272 trades" is something only one page on the internet can say. That's the kind of sentence that gets quoted.

## What I changed on this site

The parts visitors never see:

- **Crawlers are welcome.** The site's robots rules let AI crawlers read the pages, and only keep them out of the API routes.
- **A sitemap and an RSS feed,** so new pages get found.
- **An llms.txt file,** a plain-text guide to the site written for AI tools, plus a full-text version, and a Markdown copy of every post.
- **Structured data** that says who I am, what the site is and what each post is, in a format search engines read.
- **IndexNow,** which tells Bing about new and changed pages straight away. Several AI search tools draw on Bing's index.
- **A description for every page,** written as the answer, not a teaser.

And the parts they do see: every new post follows the rules above. The older research posts still open with stories, so the next job is to add a short answer and a key number to the top of each.

## How I measured it, for under a dollar

You can do this by hand: ask ChatGPT your ten most important questions, note the sources it cites, and repeat in two months. I wanted more than ten, so I used a pay-per-call data tool from Claude Code.

What I pulled on 5 December 2026:

- Google's top 10 for 49 searches.
- The "People also ask" questions and AI Overview sources for 25 of them.
- ChatGPT's answer, with the sources it cited, for 24 questions. About a third of a cent each.

The whole thing cost $0.40. Re-running the 24 ChatGPT questions in February will cost about 7 cents. Claude Code wrote the scripts, made the calls and summarised what came back.

## The lesson from a second baseline

I ran the same kind of check for a company I work with, across ChatGPT, Gemini, Google's AI Mode and Perplexity. The clearest finding had nothing to do with tricks. The AI tools repeated the company's own figures, including old ones, because older pages on its site still published them. Different answers quoted different numbers, all taken from the company itself.

So before you try to get cited, check what you're already saying. AI tools don't make up your story. They quote whatever your pages say, old pages included. Fix those first.

## When I'll know

I'll re-run the same questions around 5 February 2027 and update this post with what changed, including if the answer is still nothing.

If you'd like a site that's built this way from the start, that's work I do. And if you're just starting, [what a personal brand website should have](/writing/personal-brand-website) covers the basics.

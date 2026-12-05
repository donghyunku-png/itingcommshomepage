---
title: "AI Search Clicks: Separate Estimates from Measured Results"
slug: "ai-search-clicks-measurement"
category: "GEO"
description: "What a single-site experiment can teach us about distinguishing AI visibility, search traffic, and business outcomes"
author: "ITING Communications"
published: "2026-11-11"
updated: "2026-12-05"
draft: false
sources:
  - Zyppy Signal | https://signal.zyppy.com/p/we-opted-out-of-google-ai-search
  - Search Engine Journal | https://www.searchenginejournal.com/googles-ai-features-sent-one-site-an-estimated-21-of-its-clicks/596267/
  - Google Search Console Help | https://support.google.com/webmasters/answer/16984139
  - Google Search Console Help | https://support.google.com/webmasters/answer/16908024
  - Google Search Central | https://developers.google.com/search/blog/2026/12/search-generative-ai-insights#clicks_and_ctr_in_the_generative_ai_performance_reports
---

# AI Search Clicks: Separate Estimates from Measured Results

## What should we check after appearing in an AI answer?

Your brand appears in an AI answer. What belongs in the next performance report? A recorded mention, a website visit, and a customer inquiry represent different stages. Separating them helps explain what has been observed and what remains unknown.

A recently published experiment offers a useful starting point. The important question is how the number was produced, rather than whether it should become your next target.

## The estimated 21% share comes from one site

Cyrus Shepard excluded Zyppy from Google’s AI search features for 28 days beginning September 1, 2026, then compared that period with 28 days after opting back in. Using comparisons that also matched queries and ranking positions, he estimated that AI features produced about 21% of the site’s Google search clicks. This was an inferred contribution, not a separately recorded click count, from one experiment on one site. [Read the original methods and findings](https://signal.zyppy.com/p/we-opted-out-of-google-ai-search)

This is not an industry average or evidence of revenue impact. Comparing different time periods also leaves other possible influences to consider.

## Start with the data you can actually see

As of November 11, 2026, Google’s official help page described an AI performance report providing impressions for AI Overviews and AI Mode, with dimensions including pages, countries, and devices. At the time it did not describe a separate AI-click metric. Google also notes that insufficient impressions can explain why a site does not see the report. [Read the report documentation](https://support.google.com/webmasters/answer/16984139)

**December 5, 2026 update.** On December 1 (U.S. local date), Google [announced](https://developers.google.com/search/blog/2026/12/search-generative-ai-insights#clicks_and_ctr_in_the_generative_ai_performance_reports) that it had added clicks and average click-through rate (CTR) to the generative AI performance reports for Search and Discover. When a property shows AI data, record Google AI clicks and total web-search clicks in separate columns without adding them together. AI clicks are not brand citations, inquiries, or revenue. If the report or data is unavailable, mark it as unknown rather than zero. [How to distinguish Google AI clicks from brand citations](/en/blog/geo-google-ai-clicks-ctr/)

We suggest keeping these observations separate:

- Answer observation: Which service and question showed the brand or a link?
- Search performance: Record overall web search metrics and, when shown, Google AI impressions, clicks, and average CTR separately.
- Website outcomes: Did a visitor complete a defined action, such as an inquiry or purchase?
- Estimates: Which unobserved quantities were calculated using assumptions or comparisons?

Separate fields make it harder to mistake more appearances for more inquiries. Where a measure cannot be verified, label it unknown or estimated rather than entering zero.

## Record what else changed

For a weekly comparison, start with consistent dates, pages, country, and device conditions. Keep branded searches separate from general recommendation questions. Record any change to the questions or pages being assessed.

Also note advertising, price changes, content updates, and site errors during the same period. If inquiries rise while advertising expands, attributing the entire increase to AI visibility would need more evidence. This is a hypothetical interpretation example, not a client result.

A useful reporting row can contain the observed change, other changed conditions, and unresolved causes. Its purpose is to decide what to investigate next, rather than hide uncertainty.

## Consider traffic risk before copying the experiment

Google says excluding a site from its generative search features prevents its links and content from appearing there, removing impressions and traffic from those features. This setting is separate from AI-training controls. [Read Google’s control guidance](https://support.google.com/webmasters/answer/16908024)

We do not recommend casually excluding a live site to estimate clicks. Begin with a baseline from accessible reports and inquiry records. If an experiment is necessary, review the potential loss, observation period, and reversal criteria with the responsible team. An interesting external experiment still needs a separate decision before it becomes an operational change.

## Label the type of number in your next report

Choose one main service page this week and record answer observations, search performance, and actual inquiries separately. Attach a date range and source to each dataset, and distinguish measured values from estimates. Rechecking under consistent conditions provides a clearer basis for deciding which information or page to improve first.

A useful GEO report makes the limits of its evidence visible. Build a record of what changed for your brand instead of promising another site’s percentage.

## Sources

- Cyrus Shepard, Zyppy Signal. [We Opted Out of Google AI Search - Here’s What Happened](https://signal.zyppy.com/p/we-opted-out-of-google-ai-search). November 5, 2026.
- Matt G. Southern, Search Engine Journal. [Google’s AI Features Sent One Site An Estimated 21% Of Its Clicks](https://www.searchenginejournal.com/googles-ai-features-sent-one-site-an-estimated-21-of-its-clicks/596267/). November 9, 2026.
- Google Search Console Help. [Generative AI performance report (Search)](https://support.google.com/webmasters/answer/16984139).
- Google Search Console Help. [Search generative AI control](https://support.google.com/webmasters/answer/16908024).

Sources checked November 11, 2026 (original), and December 5, 2026 (Google reporting update). Based on an external single-site experiment and official Google documentation. The measurement recommendations are ITING’s commentary, not client results or a performance guarantee.

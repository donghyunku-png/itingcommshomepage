---
title: "Google’s AI Search Click-Through Rate Is Not Your Brand Citation Rate"
slug: "geo-google-ai-clicks-ctr"
category: "GEO"
description: "A practical one-URL workflow for comparing Google’s new generative AI clicks and CTR with brand mentions and page citations from repeatable GEO tests."
author: "ITING Communications"
published: "2026-12-02"
updated: "2026-12-10"
image: "/assets/blog/geo-google-ai-clicks-ctr/hero.webp"
image_alt: "Speech bubbles with a cited document alongside a cursor clicking a web page"
image_caption: "AI-generated concept illustration. It is not a Search Console screenshot."
image_width: "1536"
image_height: "1024"
draft: false
sources:
- Google Search Central: Generative AI performance reporting updates | https://developers.google.com/search/blog/2026/12/search-generative-ai-insights
- Google official blog: New Search and Discover capabilities | https://blog.google/products-and-platforms/products/search/discovery-updates-insights/
- Google Search Central: Generative AI performance in the Search Console API | https://developers.google.com/search/blog/2026/12/search-console-api-ai-platforms
---

# Google’s AI Search Click-Through Rate Is Not Your Brand Citation Rate

Are people actually visiting your website from Google’s AI answers? On December 1, 2026, Google announced that it had added **clicks and average click-through rate (CTR)** to its existing generative AI performance reports in Search Console. Read the Search report, which covers AI Overviews and AI Mode, separately from the generative AI report for Discover. The workflow below is based on the announcement. Check your own property to see which reports and data are available. [1] [2]

## Two ways to observe the same page

- **Google reporting:** See how often links to pages in your property appeared and received clicks in Google’s generative AI features. Average CTR is clicks divided by impressions. This is Google reporting; it does not describe activity in the Gemini app, ChatGPT or Perplexity.
- **Repeatable GEO tests:** Ask the same set of business-relevant questions under recorded conditions. For valid answers, track brand mentions and citations of the official URL separately. Keep the question, engine, date and number of valid answers. A timeout is a missing observation, not a non-mention. The sample does not estimate visits.

Suppose Search Console shows 1,000 impressions and 20 clicks for a page. That is **2% CTR**. In a separate fixed-question test, suppose six of 20 valid answers cite that page: a **30% citation rate** in that test. These are hypothetical figures. The two percentages have different denominators and describe different events.

## Start with one URL

1. **Record what is available.** If a generative AI performance report appears in Search Console, record the date range, URL, impressions, clicks and average CTR together. Mark an unavailable report as unverified, rather than recording zero.
2. **When impressions rise but clicks do not, check the denominator.** More impressions at the same click count lower CTR without reducing clicks. Compare the same page over comparable periods, then check whether the main answer and its evidence are easy to find near the top of the page.
3. **Retest one real customer question separately.** Use the same recorded conditions and check whether the answer links to the exact URL. When a page changes, record when it went live and compare clicks and citations separately. Even if both rise, a single comparison does not establish what caused the change.

The **query groups** in Insights, rolling out to some properties first, group related search topics. For groups with more than 100 impressions, Google shows impression share as one of five ranges. Do not read those ranges as exact citation rates or as a list of individual users’ prompts. [1]

A useful monthly report puts **Google clicks and CTR for one URL** next to **brand mentions and official-URL citations from your fixed questions**. Track outcomes such as inquiries and purchases separately in site analytics.

## December 9 update: You can now query these metrics through the API

Set `scope: generativeAi` in the Search Analytics API to retrieve impressions, clicks and CTR for Google’s generative AI features. This scope does not provide individual queries or average position. The default overall figures already include generative AI performance, so don’t add the two totals together. These metrics do not measure brand citations or activity in the Gemini app. [3]

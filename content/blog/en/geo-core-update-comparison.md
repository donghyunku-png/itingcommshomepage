---
title: "After a Google Core Update, Separate Rankings from AI Citations"
slug: "geo-core-update-comparison"
category: "GEO"
description: "A practical way to mark the rollout period and compare Google Search performance, AI citations, and site traffic as separate observations."
author: "ITING Communications"
published: "2026-11-25"
updated: "2026-12-08"
image: "/assets/blog/geo-core-update-comparison/hero.webp"
image_alt: "A line runs across three time periods above a magnifying glass inspecting source cards"
image_caption: "AI-generated conceptual illustration. It does not depict actual rankings or citation data."
image_width: "1536"
image_height: "1024"
draft: false
sources:
- Google Search Status Dashboard: November 2026 core update | https://status.search.google.com/incidents/WLxcJyC6jMWMfryxsKMc
- Google Search Central: Core updates and your website | https://developers.google.com/search/docs/appearance/core-updates
- Google Search Central: AI features and your website | https://developers.google.com/search/docs/fundamentals/ai-optimization-guide
- Google Search Central: Generative AI clicks and CTR | https://developers.google.com/search/blog/2026/12/search-generative-ai-insights
- Google Search Console Help: Data anomalies | https://support.google.com/webmasters/answer/6211453?hl=en-GP
---

# After a Google Core Update, Separate Rankings from AI Citations

You edit a service page. The next day its Google ranking rises, and an AI answer mentions your company. Both are useful observations. Neither tells you that the edit caused the change. When search systems are changing, start by separating **when you measured** from **what you measured**.

## Mark the rollout as a separate period

Google’s November 2026 core update began on November 10 and finished on November 24 at 6:03 a.m. Pacific time, or 11:03 p.m. in Korea. Google said the ranking update applied globally and to all languages. The announcement does not explain movements on individual sites or changes in any particular AI answer. [1]

Google recommends waiting at least a full week after completion, then comparing that week with one before the rollout. Record the dashboard timestamps and check the time zone used by your reports. Keep the rollout data, but do not mix it into either comparison window. [2]

## Measure three different things

1. **Search performance:** In Search Console, use consistent search type, country, page, and query filters when comparing impressions, clicks, and average position. An aggregate can conceal which pages actually moved.
2. **AI answers:** Repeat the same question with the same engine, language, and location settings. Record whether the brand was mentioned, which URL was cited, and whether that page supports the specific claim.
3. **Site traffic:** The standard Web report includes Google AI search traffic, but does not isolate it. If the dedicated generative AI Search report is available for your property, read its impressions, clicks, and CTR separately. If it is not available, record “unverified,” not zero. Neither report describes other AI services. [3] [4]

**Check the report before attributing a drop to rankings.** From December 5, 2026, a Search Console classification change can lower reported clicks and impressions under the branded-query filter. Google says the change did not affect Search itself. For a comparison across that date, record unfiltered Web totals alongside the branded figures. [5]

If impressions rise and citations do not change across the sampled answers, report the rise in impressions on its own. If an answer links to a new but irrelevant service page, check whether the page supports the claim before treating the link as a win. These are examples, not measured results.

## What to record today

**Site change and date / observation window / search type or AI engine / query or prompt / URL / result / remaining uncertainty.** Record the rollout and your own edits now, then repeat the comparison once the window is complete. Fix a broken page or an incorrect product fact when you find it, but avoid rewriting working pages solely because a few days of rankings moved.

Related: [How to measure AI Search visibility repeatedly](/en/blog/ai-visibility-repeat-measurement/)

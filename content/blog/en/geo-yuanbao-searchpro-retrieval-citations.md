---
title: "If Tencent’s SearchPro finds your page, will Yuanbao cite it?"
slug: "geo-yuanbao-searchpro-retrieval-citations"
category: "GEO"
description: "A practical China GEO check: separate the URLs Tencent’s SearchPro retrieves from the sources that the consumer Yuanbao assistant actually cites."
author: "ITING Communications"
published: "2026-12-09"
updated: "2026-12-09"
image: "/assets/blog/geo-yuanbao-searchpro-retrieval-citations/hero.jpg"
image_alt: "One of several search result cards on the left connects to a source card beneath an answer bubble on the right"
image_caption: "AI-generated conceptual illustration. Not a screenshot of any Tencent product."
image_width: "1536"
image_height: "1024"
draft: false
sources:
- Tencent Cloud: Yuanbao SearchPro API inputs and outputs | https://cloud.tencent.com/document/api/1806/121811
- Tencent Cloud developer documentation: Yuanbao Search MCP purpose and outputs | https://developer.cloud.tencent.com.cn/mcp/server/11764
---

# If Tencent’s SearchPro finds your page, will Yuanbao cite it?

**Your official page can appear in search results without being cited by Yuanbao.** If you are preparing a brand for the Chinese market, log what the developer search tool retrieves separately from what the consumer assistant actually shows.

## What Tencent’s documentation confirms

Tencent Cloud’s SearchPro documentation, updated on December 8, says the API takes a query and returns a list of result pages. Fields include the title, original URL, publication date, excerpt and relevance score. That score describes **how relevant a document is to the query**, not the probability that the consumer assistant will recommend the brand or cite its page. [1]

Tencent’s Search MCP exposes the search service to developer tools. The documentation says it draws on Yuanbao’s web search experience, but does not say that the same query will produce the same ordering or citations in the consumer app. Seeing results in an API dashboard is not a substitute for checking the answer a customer sees. [1] [2]

## Keep two separate records in your China GEO report

Suppose a Korean manufacturer updates a Chinese-language product specification page. A customer question might be **“这款设备支持哪些规格？请给出品牌官方链接。”** (“What specifications does this device support? Please provide the brand’s official link.”) Use the actual model name when running the check.

1. **Search candidates:** Keep the search query fixed and record any official URLs returned and when you checked them. Treat these as retrieved candidates only.
2. **Customer-facing answer:** Repeat the same question in Yuanbao under comparable conditions. Record the app or web surface, search settings and time. Check separately whether the brand is mentioned, whether an official URL is cited, and whether the cited page actually supports the specification. Mark unobserved runs as unverified.

If a page appears in the results but not in the answer, do not immediately diagnose an indexing failure. Look at what was cited instead and whether it describes the right model and specifications. Keep the **model, market, key specification and verification date** together on the official page. After changing it, check citations and factual accuracy separately using the same questions.

This guide is based on public documentation reviewed on December 9, 2026. It is not a measurement of SearchPro results or Yuanbao responses. Our [China GEO overview](/en/blog/china-geo-discovery-to-visit/) explains how ITING scopes diagnosis and content improvements.

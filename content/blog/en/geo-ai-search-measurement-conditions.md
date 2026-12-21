---
title: "Same Gemini, different answers? What to record before comparing AI search results"
slug: "geo-ai-search-measurement-conditions"
category: "GEO"
description: "A practical example of why Gemini app and API answers are not directly comparable, and what to record when measuring AI search."
author: "ITING Communications"
published: "2026-12-21"
updated: "2026-12-21"
image: "/assets/blog/geo-ai-search-measurement-conditions/hero.jpg"
image_alt: "Two parallel cards illustrate recording results from an app and an API when each receives the same question."
image_caption: "AI-generated concept illustration, not an actual app or API screen."
image_width: "1200"
image_height: "630"
draft: false
tables: true
sources:
- Google’s Gemini Helium announcement | https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-helium/
- Gemini API pricing | https://aistudio.google.com/docs/pricing#gemini-helium
- OpenAI’s ChatGPT search guide | https://help.openai.com/en/articles/9237897-searching-the-web-with-chatgpt
- Anthropic’s Claude web search guide | https://platform.claude.com/docs/en/agents-and-tools/tool-use/web-search-tool
- Google’s Gemini 3.5 Flash model documentation | https://aistudio.google.com/docs/models/gemini-3.5-flash
---

# Same Gemini, different answers? What to record before comparing AI search results

Hydrogen was a general-purpose model for tasks such as coding and multi-step work. Helium is a successor designed to handle similar jobs faster and with fewer tokens. Both have the same standard API prices per token. **Tokens are the small units counted as an AI reads and writes text.** Using fewer can make the same job cheaper, but actual token use and any separate charges for web searches vary by question. [Google announcement](https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-helium/?utm_source=chatgpt.com) · [API pricing](https://aistudio.google.com/docs/pricing#gemini-helium)

Google made Helium the default model for its new Gemini agent and began rolling it out in Search AI Mode for paid subscribers. This suggests Google is aiming to speed up multi-step work, such as searching and comparing options. Its published coding and workflow benchmarks do not establish that Helium cites official sources more accurately than ChatGPT or Claude. **GEO means checking and improving how AI answers describe your company.** Where and how you ask matters just as much as the name of the model. [ChatGPT search](https://help.openai.com/en/articles/9237897-searching-the-web-with-chatgpt?utm_source=chatgpt.com) · [Claude web search](https://platform.claude.com/docs/en/agents-and-tools/tool-use/web-search-tool)

## 1. The question can be the same while the test conditions differ

Suppose you ask, “Can you recommend a GEO marketing agency in Incheon?” in two places. One is the **Gemini app**, where a person types the question directly. The other is the **API**, where a measurement program automatically sends the question to Gemini and receives the answer. The app might mention Agency A while the API answer leaves it out. This is an illustration, not a measured result. Even with identical wording, the product, actual model version, web search setting, market, and language can differ.

## 2. Two answers don’t show that your company’s visibility fell

Record the two answers separately if they were collected under different conditions. To see a trend, repeat the same question on the same product with the same settings. If you know when the model changed, keep measurements from before and after that change separate. Track whether the answer named the company, why it recommended it, and whether it cited an official page from the company or institution. If the AI says “Agency A is in Incheon” and links to the agency’s homepage, for example, the link alone does not support that claim if there is no Incheon address on the page.

**What if only the version changes within the same AI service?** A brand’s mention frequency can shift while its relative position stays similar. Suppose the same question is asked 40 times per version. If Agency A appears in 28 old-version answers and 26 new-version answers, and both versions mention A more often than B, their relative order held in this sample. These numbers are illustrative: they do not show that the two versions have equivalent mention rates or that their recommendations and citations stayed the same.

If you want to compare across a version change, run both versions during the same period with the same questions, market, language, and web search settings. **Compare mentions, recommendations, and official-source citations separately.** [Schulte et al.’s study of AI search](https://arxiv.org/html/2604.07585v1) and [Malthouse et al.’s study of brand recommendations](https://arxiv.org/html/2609.16304v1) show why repeated measurements are more useful than a single answer. Conversely, [Chen et al.’s ChatGPT study](https://arxiv.org/abs/2307.09009) shows how behavior can shift between versions of the same service. These studies do not establish that Hydrogen and Helium produce similar Korean-language GEO results.

## 3. Record this line next time you measure

**Time | App, Search, or API | Displayed model and actual version | Web search | Market and language | Exact question**

The table shows what a record could look like, not what we measured. Assume both observations used the question “Can you recommend a GEO marketing agency in Incheon?” on December 21 at 10:00 a.m. KST, targeting Korea and using Korean.

| What to record | Gemini app | Gemini API |
|---|---|---|
| Model | Not shown in the app | Requested: `gemini-3.5-flash` / Example returned version: `gemini-3.6-flash` |
| Web search | Unknown whether it ran | Enabled / Check response metadata to see whether it actually ran |
| Agency A mentioned | Yes | No |
| Answer and citations | Save the full answer and any displayed links | Save the full response and any returned links |

For API runs, record **the model you requested** and **the actual version that answered** separately. Google says it automatically routes requests for the older `gemini-3.5-flash` to `gemini-3.6-flash`, for example. The model in the response can change even when the name in the code stays the same. Mark anything you cannot verify as “unknown,” and keep the original answer and citation links. [Google model documentation](https://aistudio.google.com/docs/models/gemini-3.5-flash)

When changing models, submit the same questions to the old and new models separately. Check whether the citations support the answers and what each usable answer costs. If you switch, state in the report which date the new model entered the measurement.

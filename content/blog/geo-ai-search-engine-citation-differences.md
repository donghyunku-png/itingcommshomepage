---
title: "같은 질문인데, 왜 AI마다 인용하는 출처가 다를까?"
slug: "geo-ai-search-engine-citation-differences"
category: "GEO"
published: "2026-12-25"
updated: "2026-12-25"
draft: false
image: "/assets/blog/geo-ai-search-engine-citation-differences/hero.jpg"
image_width: "1200"
image_height: "630"
tables: true
link_citations: true
description: "AI 검색 서비스별 인용 출처가 다른 이유와 반복 측정을 통해 고객 질문의 근거를 보강할 우선순위를 정하는 방법을 살펴봅니다."
author: "아이팅커뮤니케이션즈"
image_alt: "하나의 질문에서 갈라진 경로에 사례 근거, 비교 문서, 업계 자료 카드가 겹쳐 놓인 모습"
image_caption: "AI 생성 개념도입니다. 실제 검색 화면이나 측정 결과가 아닙니다."
sources:
- 한국광고학회 오세정 연구 (2026) | https://www.kja.koads.or.kr/article.asp?code=490615&issue=0&mode=past&page=1&searchType=&searchValue=&year=0
- Google 검색 공식 AI 최적화 안내 | https://developers.google.com/search/docs/fundamentals/ai-optimization-guide
- OpenAI 공식 ChatGPT 검색 설명 | https://help.openai.com/en/articles/9237897-searching-the-web-with-chatgpt
- SIGIR 2026: Google Search, Gemini, AI Overviews 연구 | https://web.njit.edu/~borcea/papers/acm-sigir26.pdf#page=4
- Ask Again 사전공개 연구 | https://arxiv.org/abs/2611.30819
- What Drives AI Citations? 사전공개 연구 | https://arxiv.org/abs/2610.15033
---

# 같은 질문인데, 왜 AI마다 인용하는 출처가 다를까?

AI마다 같은 질문을 다른 검색어로 풀고, 찾은 자료 중 인용할 링크를 따로 고르기 때문에 출처가 달라질 수 있습니다. 예를 들어 “GEO 마케팅 업체를 추천해 줘”라고 물어보죠. 어떤 답변에는 업체의 공식 사례가, 다른 답변에는 비교 글이나 업계 매체가 근거로 붙을 수 있습니다. 예를 들어 그렇다는 뜻이지, AI마다 정해진 출처가 있다는 뜻은 아닙니다. 마케팅팀이 이때 물어야 할 질문은 “AI마다 글을 따로 써야 하나?”가 아니라 “이 고객 질문에 답할 만한 근거가 어디에서 빠졌나?”입니다.

## 한국어 질문에서도 AI마다 참고하는 곳이 달랐다

[한국광고학회에 실린 오세정의 연구](https://www.kja.koads.or.kr/article.asp?code=490615&issue=0&mode=past&page=1&searchType=&searchValue=&year=0)는 7개 산업의 한국어 소비자 질문을 ChatGPT·Gemini·Claude·Perplexity에 두 가지 문형으로 반복해 총 984개 답변을 모았습니다. 네 서비스가 인용한 사이트 목록을 둘씩 비교했을 때, 어느 조합도 두 서비스가 인용한 전체 사이트 중 공통 사이트의 비중이 21%에 이르지 않았습니다.

어떤 의도로 묻느냐에 따라서도 차이가 났습니다. **브랜드명이 들어간 질문에선 답변의 77.4%에 자사 매체가 인용됐지만, 브랜드를 정하지 않고 카테고리를 탐색하는 질문에선 20.8%였습니다.** 두 숫자는 브랜드가 추천된 비율이 아니라 자사 매체가 인용된 답변의 비율입니다. 아직 브랜드를 정하지 않은 고객에게 닿으려면 공식 홈페이지 밖의 비교 근거도 살펴볼 이유가 있습니다.

실제 검색 과정에서 어떤 차이가 생길까요? 예를 들어 ‘GEO 업체 추천’이라는 질문에서 한 서비스는 ‘GEO 업체 비교’를, 다른 서비스는 ‘업종별 GEO 사례’를 찾아볼 수 있습니다. 둘 다 가능한 검색의 예입니다. [Google](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide)과 [OpenAI](https://help.openai.com/en/articles/9237897-searching-the-web-with-chatgpt)는 각자의 검색 기능에서 질문을 여러 검색어로 바꿔 찾는 경우가 있다고 설명합니다. [SIGIR 연구](https://web.njit.edu/~borcea/papers/acm-sigir26.pdf#page=4)에서도 같은 질문에 일반 Google 검색·AI Overviews·Gemini가 고른 출처가 달랐습니다. 검색 기능까지 다른 제품을 비교한 결과이므로 모델 버전만의 차이라고 볼 수는 없습니다.

## 한 번의 답이 아니라, 여러 답변에서 되풀이되는 출처를 본다

엔진별 우선순위를 정하기 전에 실제 고객 질문 하나를 고릅니다. 같은 문장과 언어를 유지하고, 제품과 검색 모드, 지역과 확인 날짜를 기록해 여러 번 묻습니다. 같은 서비스에서도 재질문하면 추천 목록은 달라지고 인용 출처만으로 그 변화가 모두 설명되지 않는다는 [사전공개 연구](https://arxiv.org/abs/2611.30819)도 있습니다.

아래 세 가지를 따로 기록하고, 엔진별로 해당 건수와 전체 답변 수를 함께 적습니다.

| 구분 | 무엇을 확인하나 |
|---|---|
| 언급 | 답변에 우리 회사 이름이 나왔나? |
| 추천 | 고객 조건에 맞는 후보로 우리 회사를 제안했나? |
| 인용 | 어떤 링크가 붙었고, 원문이 해당 설명을 실제로 뒷받침하나? |

이름이 나왔다고 추천된 것은 아니고, 링크가 붙었다고 그 링크가 해당 문장을 입증하는 것도 아닙니다. [인용과 브랜드 언급을 구분한 연구](https://arxiv.org/abs/2610.15033)

## 같은 사실을 준비하되, 먼저 보강할 곳을 다르게

공식 사이트에는 어느 엔진을 겨냥하든 서비스 범위와 대상, 실제로 한 일, 결과를 확인한 기간과 한계를 정확히 적습니다. 그 위에서 반복 측정 결과를 보고 다음 한 가지를 고릅니다.

- **공식 사례가 반복 인용되는데 우리 사례에 기간·대상·결과가 빠져 있다면:** 새로운 글 다섯 개보다 기존 사례 한 페이지를 먼저 고칩니다.
- **비교 기사나 업계 자료가 반복 인용되는데 우리 서비스는 비교할 근거가 없다면:** 범위·조건·검증 방법을 공개해 독립 매체나 업계 단체가 직접 확인하고 비교할 수 있게 합니다.
- **이미 인용되는데 추천 이유가 약하다면:** 글을 더 배포하기 전에 실제 고객 질문에 답하는지 봅니다. 예를 들어 “중국어 AI 검색을 어디까지 점검하나요?”에 구체적인 범위와 산출물을 제시할 수 있는지 확인합니다.

이 조치는 언급률이 오른다는 보장이 아니라, 무엇부터 고칠지 정하는 방법입니다. 한 가지를 바꾼 뒤 같은 조건으로 다시 측정해, 인용과 언급, 추천이 각각 어떻게 달라졌는지 봅니다.

오늘 하나만 해본다면, 고객이 처음 상담할 때 가장 자주 묻는 질문을 골라 두 AI에 같은 문장으로 몇 번씩 물어보세요. 두 답변 묶음에서 되풀이되는 링크를 열고, 우리 공식 사례를 고칠지 외부에서도 확인할 수 있는 근거를 보강할지 한 가지만 정해 보세요.

**공통으로 갖출 근거는 같지만, 어디부터 보강할지는 엔진별로 달라질 수 있다.**

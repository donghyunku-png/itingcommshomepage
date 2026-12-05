---
title: "AI 검색이 만든 클릭, 추정치와 실측치를 나눠 봅니다"
slug: "ai-search-clicks-measurement"
category: "GEO"
description: "한 사이트의 AI 검색 클릭 추정 실험을 계기로 살펴보는 노출, 유입, 문의 성과의 구분과 측정 방법"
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

# AI 검색이 만든 클릭, 추정치와 실측치를 나눠 봅니다

## AI 답변에 나온 다음, 무엇을 확인할까요

우리 브랜드가 AI 답변에 등장했습니다. 다음 보고서에는 어떤 성과를 적어야 할까요? 이름이 보인 횟수, 홈페이지를 방문한 사람, 실제 문의는 각각 다른 단계입니다. 이들을 구분해 놓아야 어떤 변화까지 확인했고 무엇은 아직 알 수 없는지 설명할 수 있습니다.

최근 공개된 한 사이트의 실험은 이 질문을 생각해 볼 계기가 됩니다. 핵심은 특정 숫자를 목표로 삼는 것보다, 그 숫자가 어떻게 만들어졌는지 살펴보는 데 있습니다.

## ‘클릭의 약 21%’는 한 사이트의 추정입니다

Zyppy의 Cyrus Shepard는 자사 사이트를 2026년 9월 1일부터 28일간 구글 AI 검색 기능에서 제외한 뒤, 다시 포함한 28일과 비교했습니다. 검색어와 순위가 같은 조건도 대조해, 전체 구글 검색 클릭 중 약 21%가 AI 기능에서 발생한 것으로 추정했습니다. 직접 분리 집계한 클릭 수가 아니며, 한 사이트에서 한 번 수행한 실험입니다. [실험 원문과 방법](https://signal.zyppy.com/p/we-opted-out-of-google-ai-search)

한 사이트의 추정치를 업계 평균이나 매출 효과로 볼 수는 없습니다. 시기가 다른 두 구간을 비교했으므로 다른 요인의 영향도 따로 살펴봐야 합니다.

## 먼저 실제로 볼 수 있는 항목을 확인합니다

2026년 11월 11일 당시 구글 공식 도움말은 생성형 AI 성과 보고서에서 AI Overviews와 AI Mode의 노출수를 제공한다고 설명했습니다. 페이지, 국가, 기기 등의 구분도 안내했지만, AI 클릭을 따로 집계하는 항목은 당시 문서에서 확인되지 않았습니다. 보고서가 보이지 않는 이유로는 충분한 노출이 쌓이지 않은 경우도 제시합니다. [구글 보고서 안내](https://support.google.com/webmasters/answer/16984139)

**2026년 12월 5일 업데이트.** Google은 12월 1일(미국 현지) Search와 Discover의 생성형 AI 성과 보고서에 클릭수와 평균 클릭률(CTR)을 추가했다고 [발표했습니다](https://developers.google.com/search/blog/2026/12/search-generative-ai-insights#clicks_and_ctr_in_the_generative_ai_performance_reports). 해당 속성에서 데이터가 표시되면 Google AI 클릭과 웹 검색 전체 클릭을 별도 열에 기록하세요. 둘을 합치거나, AI 클릭을 브랜드 인용률·문의·매출로 읽지 않습니다. 보고서나 데이터가 없으면 0이 아니라 미확인으로 남깁니다. [Google AI 클릭과 브랜드 인용률을 구분하는 방법](/blog/geo-google-ai-clicks-ctr/)

따라서 보고서를 만들 때는 다음처럼 관측한 내용을 나눠 적어보기를 권합니다.

- 답변 관측: 어떤 서비스에서 어떤 질문에 브랜드나 링크가 보였는가
- 검색 성과: 웹 검색 전체 지표와, 표시되는 경우 Google AI 노출·클릭·평균 CTR을 각각 기록했는가
- 사이트 성과: 방문 이후 문의나 구매처럼 정해 둔 행동이 발생했는가
- 추정: 직접 확인하지 못한 부분을 어떤 가정과 비교로 계산했는가

서로 다른 항목을 한 열에 합치지 않으면, 노출 증가를 문의 증가처럼 읽는 일을 줄일 수 있습니다. 직접 확인할 수 없는 항목은 ‘0’ 대신 ‘미확인’이나 ‘추정’으로 표시하는 편이 낫겠습니다.

## 변화의 원인을 설명할 수 있게 기록합니다

주간 비교를 시작한다면 기간, 대상 페이지, 국가와 기기 조건을 먼저 고정해 보세요. 브랜드명을 넣은 검색과 일반적인 추천 질문도 구분합니다. 질문이나 대상 페이지가 바뀌면 결과 옆에 그 사실을 남깁니다.

같은 기간에 진행한 광고, 가격 변경, 콘텐츠 수정, 사이트 오류도 함께 기록할 필요가 있습니다. 예를 들어 문의가 늘었더라도 동시에 광고를 확대했다면, 증가분을 전부 AI 노출 덕분이라고 적기 어렵습니다. 이는 특정 고객의 실적이 아닌 해석 방법을 설명하기 위한 가상 상황입니다.

보고서 한 줄에는 ‘확인한 변화’, ‘함께 바뀐 조건’, ‘아직 확인하지 못한 원인’을 나란히 남길 수 있습니다. 불확실성을 숨기기보다 다음 점검에서 무엇을 확인할지 정하는 용도입니다.

## 실험을 그대로 따라 하기 전에 유입 손실을 따져봅니다

구글은 생성형 AI 검색에서 사이트를 제외하면 해당 기능에서 사이트 링크와 콘텐츠가 표시되지 않고, 그 기능을 통한 노출과 유입도 받지 못한다고 안내합니다. 이 설정은 AI 학습 제어와도 구분됩니다. [구글 제어 기능 안내](https://support.google.com/webmasters/answer/16908024)

따라서 클릭을 알아보기 위해 운영 중인 사이트를 무작정 제외하는 방식은 권하지 않습니다. 우선 현재 접근 가능한 보고서와 문의 기록으로 기준선을 만들고, 실험이 꼭 필요하다면 담당자와 손실 가능성, 관찰 기간, 되돌릴 기준을 검토해야 합니다. 외부의 흥미로운 실험이 곧바로 우리 사이트의 실행 지침이 되는 것은 아닙니다.

## 다음 보고서에는 숫자의 성격도 함께 적습니다

이번 주에는 주요 서비스 페이지 하나를 골라 답변 관측, 검색 성과, 실제 문의를 각각 기록해 보세요. 자료마다 기간과 출처를 붙이고, 실측값과 추정값을 표시합니다. 이후 같은 조건에서 다시 확인하면 어떤 정보나 페이지를 먼저 개선할지 논의하기 쉬워집니다.

GEO 성과를 설명할 때도 확인한 범위를 분명히 하는 것이 출발점입니다. 다른 사이트의 비율을 약속하기보다, 우리 브랜드에서 어떤 변화가 일어났는지 설명할 수 있는 기록을 쌓아갑니다.

## 참고 자료

- Cyrus Shepard, Zyppy Signal. [We Opted Out of Google AI Search - Here’s What Happened](https://signal.zyppy.com/p/we-opted-out-of-google-ai-search). 2026년 11월 5일.
- Matt G. Southern, Search Engine Journal. [Google’s AI Features Sent One Site An Estimated 21% Of Its Clicks](https://www.searchenginejournal.com/googles-ai-features-sent-one-site-an-estimated-21-of-its-clicks/596267/). 2026년 11월 9일.
- Google Search Console Help. [Generative AI performance report (Search)](https://support.google.com/webmasters/answer/16984139).
- Google Search Console Help. [Search generative AI control](https://support.google.com/webmasters/answer/16908024).

자료 확인일: 2026년 11월 11일(초판), 12월 5일(Google 보고서 업데이트). 외부 단일 사이트 실험과 구글 공식 도움말을 바탕으로 작성했습니다. 측정 제안은 ITING의 해설이며, 고객 실적이나 성과 보장을 뜻하지 않습니다.

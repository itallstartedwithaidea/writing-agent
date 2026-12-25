# ✍️ Writing Agent

[English](README.md) | [Français](README.fr.md) | [Español](README.es.md) | [中文](README.zh.md) | [Nederlands](README.nl.md) | [Русский](README.ru.md) | [한국어](README.ko.md)

**AI로 나만의 목소리로 쓰고, 초안을 수천 권의 출판된 책과 뉴스 기사와 비교하세요.**
*Ghost Protocol 방법론 기반*

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-20%2B-green.svg)](https://nodejs.org/)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)

> 이 페이지는 3.0 버전 요약입니다. 전체 최신 문서는 [영어판](README.md)에 있습니다.

Writing Agent는 오픈소스 CLI 도구입니다. 직접 관리하는 보이스 프로필과 직접 제공한 사실을 바탕으로 블로그, 게시물, 이메일 등을 작성합니다. 그런 다음 뚝뚝 끊기는 문장, 상투적인 표현, 반복되는 문장 시작 등 40가지를 확인합니다.

기준 범위는 퍼블릭 도메인 책, 잡지, 신문 샘플 2,092개와 Wikinews 기사 4,088개로 측정했습니다.

**약속하지 않는 것.** AI 탐지기를 피하려는 도구가 아니며, 어떤 도구도 탐지 결과를 보장할 수 없습니다. 학교, 출판사, 플랫폼이 요구하면 AI 사용 사실을 밝히세요.

### v3.0 신기능 (2026년 12월)

- **지어낸 이야기 없음.** 초안은 `--context`에 넣은 내용만 사용합니다. 사실이 부족하면 `[ADD: ...]` 메모를 남깁니다.
- **실제 글과 비교.** 책 샘플의 96%, 뉴스 기사의 98%가 통과합니다.
- **글쓰기 노트.** `ghost craft`는 좋은 작가들의 기법 15가지를 예문과 출처와 함께 보여 줍니다.

---

## 목차

- [작동 방식](#작동-방식)
- [아키텍처](#아키텍처)
- [설치](#설치)
- [빠른 시작](#빠른-시작)
- [CLI 레퍼런스](#cli-레퍼런스)
- [콘텐츠 유형](#콘텐츠-유형)
- [40점 QA 시스템](#40점-qa-시스템)
- [플랫폼 어댑터](#플랫폼-어댑터)
- [보이스 프로필](#보이스-프로필)
- [설정](#설정)
- [Wiki & 예제](#wiki--예제)
- [연구 & 인용](#연구--인용)
- [기여](#기여)
- [라이선스](#라이선스)

---

## 작동 방식

Ghost Protocol v3는 네 가지 핵심 법칙으로 작동합니다:

1. 제공한 사실만 사용합니다.
2. 내 목소리가 먼저입니다.
3. 표현을 베끼지 않고 기법을 배웁니다.
4. 초안을 출판된 글과 비교합니다.

### 5단계 파이프라인

```
┌─────────────────────────────────────────────────────────────────────┐
│                      GHOST PROTOCOL PIPELINE                        │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  ┌──────────┐   ┌──────────┐   ┌──────────┐   ┌──────────┐   ┌──┐ │
│  │ STAGE 1  │──▶│ STAGE 2  │──▶│ STAGE 3  │──▶│ STAGE 4  │──▶│5 │ │
│  │ Profile  │   │ Pattern  │   │  40-Pt   │   │ Platform │   │  │ │
│  │ Intake   │   │ Inject   │   │   QA     │   │ Adapt    │   │  │ │
│  └──────────┘   └──────────┘   └────┬─────┘   └──────────┘   └──┘ │
│                                     │                               │
│                              FAIL? ◀┘                               │
│                                │                                    │
│                         ┌──────▼──────┐                             │
│                         │  Targeted   │                             │
│                         │  Revision   │──── Loop back to Stage 2    │
│                         └─────────────┘                             │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 설치

### 사전 요구사항

- Node.js 20+
- npm 또는 yarn
- Anthropic API 키 (Claude용) 또는 OpenAI API 키 (GPT-4용)

### 설치

```bash
git clone https://github.com/itallstartedwithaidea/writing-agent.git
cd writing-agent
npm install
npm link
cp config/default.yaml config/local.yaml
```

---

## 빠른 시작

### LinkedIn 게시물 작성

```bash
ghost write --type linkedin --topic "Why most Google Ads accounts waste 40% of budget on branded search they'd get organically"
```

### 블로그 글 작성

```bash
ghost write --type blog --topic "The ROAS trap: why your client thinks they're winning while actually losing" --length 1500
```

### Reddit 댓글 작성

```bash
ghost write --type reddit-comment --context "Someone asked: What's the biggest Google Ads mistake you see?" --tone casual
```

### 기존 텍스트에 탐지 QA 실행

```bash
ghost check --file my-article.md
ghost check --text "paste your text here"
ghost check --file my-article.md
```

---

## 콘텐츠 유형

| 유형 | CLI 플래그 | 설명 | 기본 길이 |
|------|----------|-------------|---------------|
| 블로그 글 | `blog` | 웹사이트/Substack용 장문 전문가 콘텐츠 | 1200 단어 |
| LinkedIn 게시물 | `linkedin` | 전문적 사고 리더십, 스크롤 멈추게 하는 | 200 단어 |
| Reddit 게시물 | `reddit` | 동료 수준 지식 공유, 커뮤니티 목소리 | 400 단어 |
| Reddit 댓글 | `reddit-comment` | 직접적 응답, 캐주얼, 구체적 | 150 단어 |
| Substack 기사 | `substack` | 뉴스레터 스타일, 개인적, 연재 | 1500 단어 |
| 백서 | `whitepaper` | 데이터 기반, 권위 있는, 구조화된 | 3000 단어 |
| 이메일 | `email` | 직접적, 군더더기 없는, 행동 지향 | 150 단어 |
| Instagram 캡션 | `instagram` | 비주얼 우선, 개성 전면 | 150 단어 |
| Facebook 게시물 | `facebook` | 참여 유도, 공유 가능, 커뮤니티 | 200 단어 |
| X/Twitter | `twitter` | 임팩트 있는, 의견 있는, 스레드 준비 | 280자 |
| 웹사이트 카피 | `website` | 전환 중심, 명확한, 혜택 기반 | 500 단어 |
| 답변 | `reply` | 컨텍스트에 맞는, 가치 추가 | 100 단어 |

---

## 40점 QA 시스템

모든 초안은 40가지 확인을 거칩니다. 20가지는 글에서 측정하고, 나머지는 점수에 포함되지 않는 알림입니다. 심각한 실패가 없고 가벼운 실패가 3개 이하이면 통과합니다. 전체 목록은 [위키](docs/wiki/03-the-40-checks-explained.md)(영어)에 있습니다.

---

## 저널리즘 연구 (v2.0)

### 실제 작가가 하는 것 (AI가 하지 않는 것)

| 패턴 | 실제 글쓰기 | AI 글쓰기 |
|---|---|---|
| **단락 길이** | 1-2 문장 (뉴스), 크게 변동 (피처) | 3-5 문장, 의심스러울 정도로 균일 |
| **문장 길이** | 한 기사 내 7-52 단어 범위 | 일관된 15-25 단어 |
| **시작** | 장면, 구체적 사실, 또는 뉴스 리드 | "오늘날 빠르게 변화하는 세계에서..." |
| **전환** | 갑작스러운 전환, 섹션 구분, "하지만." | "그렇긴 하지만," "그래서 이게 무슨 뜻일까요?" |
| **데이터** | 15.2%, $36.8M, 23번 공격 중 0-5 | "상당한 증가," "데이터가 보여주듯" |
| **비유** | 한 번 쓰고 끝. 다시 언급하지 않음. | 하나의 비유가 전체 글에 관통 |
| **목소리** | 800단어당 2-3개의 구체적 개성 순간 | 모든 단락에 개성 마커 |
| **결말** | 인용, 구체적 사실, 또는 그냥 멈춤 | 요약 목록 또는 "핵심 교훈은?" |

---

## 연구 & 인용

Ghost Protocol은 50개 이상의 출처와 v2 저널리즘 코퍼스 연구를 기반으로 구축되었습니다. 전체 학술 인용은 `docs/wiki/09-research-and-citations.md`에 있습니다.

---

## 기여

가이드라인은 [CONTRIBUTING.md](CONTRIBUTING.md)를 참조하세요. 기여를 환영하는 주요 영역:

- **새로운 플랫폼 어댑터** (TikTok, Discord, Slack 등)
- **보이스 프로필 템플릿** — 다양한 업종용
- **추가 QA 검사** — 새로운 탐지 방법 등장에 따라
- **탐지기 API 통합** — 새로운 탐지 도구용
- **언어 지원** — 영어 외
- **벤치마크 데이터셋** — 테스트용

---

## 라이선스

MIT 라이선스. 자세한 내용은 [LICENSE](LICENSE)를 참조하세요.

---

## 면책 조항

Writing Agent는 작가가 진정성 있고 고품질의 콘텐츠를 생산하는 것을 돕기 위해 설계되었습니다. 학문적 부정행위, 사기 또는 기만을 촉진하기 위해 설계된 것이 아닙니다. 이 도구의 목적은 AI 보조 글쓰기가 독자가 기대하고 받을 자격이 있는 품질, 목소리, 진정성을 유지하도록 보장하는 것입니다. 책임감 있게 사용하세요.

---

<p align="center">
  <strong><a href="https://itallstartedwithaidea.com">It All Started With A Idea</a> 제작</strong><br>
  <em><a href="https://ahmeego.com/">ahmeego.com</a> 에코시스템의 일부</em>
</p>

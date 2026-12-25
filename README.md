# ✍️ Writing Agent

[English](README.md) | [Français](README.fr.md) | [Español](README.es.md) | [中文](README.zh.md) | [Nederlands](README.nl.md) | [Русский](README.ru.md) | [한국어](README.ko.md)

**Write in your own voice with AI, then compare the draft with thousands of published books and news articles.**
*CLI tool and multi-agent framework, built on the Ghost Protocol method*

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-20%2B-green.svg)](https://nodejs.org/)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)

Writing Agent is an open-source CLI that drafts blog posts, LinkedIn posts, emails and other content from a voice profile you control and facts you supply. Then it runs 40 checks on the draft. They look at choppy sentences, stock phrases, repeated openings, runs of threes and the leftovers chatbots leave behind. You get a report and a cleaner draft to edit.

The normal ranges were set and tested on samples of 2,092 public-domain books, magazines and newspaper works and 4,088 Wikinews articles. The [craft library page](docs/wiki/11-craft-library.md) shows the sources, the method and the limits.

**What it does not promise.** No tool can guarantee a detector score, and detectors change often. Writing Agent is meant to make drafts better and more specific to you. Disclose AI help wherever a school, publisher or platform asks you to.

### What's New in v3.0 (December 2026)

- **Measured against real writing.** The old checks failed 98% of the published book samples we ran and every one of the 88 news articles. The ranges now come from published work. On the half of the samples kept out of the ranges, 97% of news articles and 88% of book samples pass.
- **No made-up stories.** Version 2 asked for a personal anecdote and a metric in every blog post, so it invented them. Now a draft uses only what you put in `--context`. If it needs something you didn't give it, it leaves an `[ADD: ...]` note.
- **Craft notes.** 15 writing moves, each with a short example from an author like Frederick Douglass, Ida B. Wells or Nellie Bly and a link to the book. Run `ghost craft` to read them.
- **Choppy rhythm is a hard fail.** Short sentence after short sentence is the clearest habit we found in our own AI drafts.
- **Voice before rules.** Your voice profile wins over any craft note, and sample profiles no longer carry catchphrases.

### What's New in v2.2 (December 2026)

- **Honest scoring.** Checks a script can't really measure are reminders and don't count toward the score.
- **CI and git hooks.** `ghost check` reads files or a pipe, `--strict` sets the exit code, and there's a GitHub Action.
- **Your field's terms.** List your own terms in `qa.domain_terms`.

---

## Table of Contents

- [How It Works](#how-it-works)
- [Architecture](#architecture)
- [Installation](#installation)
- [Quick Start](#quick-start)
- [CLI Reference](#cli-reference)
- [Content Types](#content-types)
- [The 40-Point QA System](#the-40-point-qa-system)
- [Platform Adapters](#platform-adapters)
- [Voice Profiles](#voice-profiles)
- [Integration with Existing Repos](#integration-with-existing-repos)
- [Configuration](#configuration)
- [Wiki & Examples](#wiki--examples)
- [Research & Citations](#research--citations)
- [Contributing](#contributing)
- [License](#license)

---

## How It Works

The Ghost Protocol method has four rules:

1. **Your facts only.** The draft uses what you give it. It never makes up a client, a story, a number or a quote.
2. **Your voice first.** The voice profile says how you think and talk. Nothing else overrides it.
3. **Learn the move, not the words.** The craft notes teach what good writers do. The draft doesn't copy their sentences or their old-fashioned style.
4. **Check against real writing.** A range is only used if published books and news stories pass it.

### The 5-Stage Pipeline

```
┌─────────────────────────────────────────────────────────────────────┐
│                      GHOST PROTOCOL PIPELINE                        │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  ┌──────────┐   ┌──────────┐   ┌──────────┐   ┌──────────┐   ┌──┐ │
│  │ STAGE 1  │──▶│ STAGE 2  │──▶│ STAGE 3  │──▶│ STAGE 4  │──▶│5 │ │
│  │ Profile  │   │  Write   │   │    40    │   │ Platform │   │  │ │
│  │ Intake   │   │  Draft   │   │  Checks  │   │ Adapt    │   │  │ │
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

## Architecture

### System Overview

```
writing-agent/
├── src/
│   ├── cli.js                  # CLI entry point
│   ├── ghost.js                # Main orchestrator
│   ├── benchmark.js            # Scores files with the QA system
│   ├── agents/
│   │   ├── profile-agent.js    # Stage 1: Content profiling & voice loading
│   │   ├── writer-agent.js     # Stage 2: First draft and revisions
│   │   ├── qa-agent.js         # Stage 3: Runs the 40 checks
│   │   ├── adapter-agent.js    # Stage 4: Platform adaptation
│   │   └── polish-agent.js     # Stage 5: Cleans spacing and hidden characters
│   ├── checks/
│   │   └── index.js            # All 40 checks and the runner
│   ├── templates/
│   │   └── content-types.js    # The 12 content types
│   └── utils/
│       ├── craft-stats.js      # Rhythm, word and structure measurements
│       ├── craft-notes.js      # Picks craft notes for a content type
│       ├── config.js           # Loads default.yaml, local.yaml and env vars
│       ├── detector-api.js     # Multi-detector API client
│       ├── docx-export.js      # Word (.docx) output
│       ├── normalizer.js       # Unicode/whitespace normalization
│       ├── phrase-blacklist.js # AI phrase kill list
│       ├── sentence-tools.js   # Sentence splitting, length analysis
│       └── text-analysis.js    # Perplexity, burstiness, entropy calculations
├── config/
│   ├── craft-baseline.json     # Ranges measured from published writing
│   ├── craft-notes.yaml        # 15 writing moves with sources
│   ├── default.yaml            # Default configuration
│   └── voice-profiles.yaml     # Voice profile definitions
├── docs/wiki/                  # Full documentation (11 pages)
├── examples/outputs/           # Before/after examples
├── scripts/build-baseline.js   # Measures a new baseline from your own samples
├── scripts/benchmark.js        # Same as `ghost benchmark`
└── tests/
```

### Agent Architecture

Ghost Protocol uses a **5-agent pipeline** where each agent has a specific responsibility:

```
┌─────────────────────────────────────────────────────────────────┐
│                    AGENT ORCHESTRATION                           │
│                                                                 │
│  ┌─────────────────┐                                           │
│  │  PROFILE AGENT   │  Classifies content type, loads voice    │
│  │  (Simba-class)   profile, picks craft notes and           │
│  └────────┬────────┘  platform rules                           │
│           │                                                     │
│  ┌────────▼────────┐                                           │
│  │  WRITER AGENT    │  Writes from your facts and voice,       │
│  │  (Nemo-class)    │  then revises whatever the checks        │
│  └────────┬────────┘  caught, without adding facts             │
│           │                                                     │
│  ┌────────▼────────┐      ┌─────────────┐                     │
│  │   QA AGENT       │─────▶│  REVISION   │                     │
│  │  (Baymax-class)  │ FAIL │  LOOP       │──▶ Back to Writer   │
│  └────────┬────────┘      └─────────────┘                     │
│           │ PASS                                                │
│  ┌────────▼────────┐                                           │
│  │ ADAPTER AGENT    │  Formats for target platform             │
│  │  (Elsa-class)    │  (LinkedIn, Reddit, Docs, Word, etc.)   │
│  └────────┬────────┘                                           │
│           │                                                     │
│  ┌────────▼────────┐                                           │
│  │  POLISH AGENT    │  Cleans spacing and strips               │
│  │  (Mowgli-class)  │  hidden characters                       │
│  └─────────────────┘                                           │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

> **Note:** Agent class names reference the Disney-named agent taxonomy from [ahmeego.com](https://ahmeego.com/) for consistency with the existing 25+ agent ecosystem.

### How It Connects to Your Existing Repos

```
┌──────────────────────────────────────────────────────────────────┐
│                 IT ALL STARTED WITH A IDEA                        │
│                    ECOSYSTEM MAP                                  │
├──────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────────┐    ┌──────────────────┐                   │
│  │  writing-agent   │    │ advertising-hub   │                   │
│  │  (THIS REPO)      │◄──▶│ (14 platforms)    │                   │
│  │                   │    │ 25+ agents        │                   │
│  │  • Writing Agent  │    │ • Simba (Search)  │                   │
│  │  • QA Engine      │    │ • Nemo (Display)  │                   │
│  │  • Platform       │    │ • Elsa (Social)   │                   │
│  │    Adapters       │    │ • Baymax (Audit)  │                   │
│  └───────┬──────────┘    └────────┬─────────┘                   │
│          │                        │                              │
│          │    ┌───────────────────┘                              │
│          │    │                                                   │
│  ┌───────▼────▼─────┐    ┌──────────────────┐                   │
│  │ google-ads-mcp    │    │  ContextOS        │                   │
│  │ (23 MCP tools)    │    │  (Unified MCP     │                   │
│  │                   │    │   Context Layer)   │                   │
│  │ • Campaign data   │    │                   │                   │
│  │ • Ad copy context │    │ • Session memory  │                   │
│  │ • Performance     │    │ • Voice profiles  │                   │
│  │   metrics         │    │ • Content history │                   │
│  └──────────────────┘    └──────────────────┘                   │
│                                                                  │
│  ┌──────────────────┐    ┌──────────────────┐                   │
│  │ intel-harvester   │    │ google-ads-audit  │                   │
│  │ v2.1              │    │ engine (250-pt)   │                   │
│  │                   │    │                   │                   │
│  │ • Competitor      │    │ • Audit data for  │                   │
│  │   content intel   │    │   case studies    │                   │
│  │ • Topic discovery │    │ • Performance     │                   │
│  │ • Trend signals   │    │   proof points    │                   │
│  └──────────────────┘    └──────────────────┘                   │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘
```

**Integration Points:**

| Repo | Integration | Purpose |
|------|-------------|---------|
| `advertising-hub` | Writing Agent registers as a content agent alongside existing 25+ agents | Content creation within the ad management workflow |
| `google-ads-mcp` | Writing Agent pulls campaign performance data via MCP tools | Real metrics and case study data for authentic content |
| `ContextOS` | Voice profiles, session memory, and content history stored in ContextOS | Persistent voice calibration across sessions |
| `intel-harvester` | Competitor content intelligence feeds into topic discovery | Topics and angles for you to check |
| `google-ads-audit-engine` | Audit findings become proof points in content | Specific figures you can verify |

---

## Installation

### Prerequisites

- Node.js 20+
- npm or yarn
- An Anthropic API key (for `ghost write` and `ghost check --fix`)

### Install

```bash
# Clone the repository
git clone https://github.com/itallstartedwithaidea/writing-agent.git
cd writing-agent

# Install dependencies
npm install

# Link CLI globally
npm link

# Copy and configure
cp config/default.yaml config/local.yaml
# Edit config/local.yaml with your API keys
```

### API Keys (Optional but Recommended)

For the multi-detector QA pipeline, you'll want API keys for:

```yaml
# config/local.yaml
detectors:
  gptzero:
    api_key: "your-gptzero-api-key"
    threshold: 30  # Max acceptable AI probability %
  pangram:
    api_key: "your-pangram-api-key"
    threshold: 30
  originality:
    api_key: "your-originality-api-key"
    threshold: 30

llm:
  provider: "anthropic"
  api_key: "your-api-key"
  model: "claude-sonnet-5-5"
```

---

## Quick Start

### Write a LinkedIn Post

```bash
ghost write --type linkedin --topic "Why most Google Ads accounts waste 40% of budget on branded search they'd get organically"
```

### Write a Blog Post

```bash
ghost write --type blog --topic "The ROAS trap: why your client thinks they're winning while actually losing" --length 1500
```

### Write a Reddit Comment

```bash
ghost write --type reddit-comment --topic "The first setting I'd check" --context "Someone asked: What's the biggest Google Ads mistake you see?" --tone casual
```

### Write an Email

```bash
ghost write --type email --topic "Q1 performance summary and recommended budget reallocation"
```

### Check Existing Text

```bash
ghost check --file my-article.md
ghost check --text "paste your text here"
```

### Export to Different Formats

```bash
ghost write --type blog --topic "..." --output docx --output-file post.docx
ghost write --type blog --topic "..." --output markdown
ghost write --type blog --topic "..." --output html
```

---

## CLI Reference

### `ghost write`

Generate content through the full 5-stage pipeline.

```
Usage: ghost write [options]

Options:
  --type <type>          Content type (required)
                         blog, linkedin, reddit, reddit-comment, substack,
                         whitepaper, email, instagram, facebook, twitter,
                         website, reply
  --topic <topic>        Topic or brief for the content
  --context <context>    Your facts, numbers, sources and stories, or the post you're replying to.
                         The draft uses nothing it isn't given.
  --context-file <path>  Read the context from a text file
  --sample-file <path>   Your own writing, so the draft can follow how you really sound
  --tone <tone>          Override voice tone (casual, professional, technical, persuasive)
  --length <words>       Target word count (default varies by type)
  --voice <profile>      Voice profile to use (default: "john-williams")
  --output <format>      Output format: markdown, docx, html, txt (default: markdown)
  --output-file <path>   Save to specific file path
  --no-qa                Skip QA checks (not recommended)
  --no-detect            Skip multi-detector validation
  --verbose              Show all QA check results
  --dry-run              Show plan without generating content
```

### `ghost check`

Check any text against published writing.

```
Usage: ghost check [options] [files...]

Arguments:
  files                  Files to check (use - for stdin). A pipe works too.

Options:
  --file <path>          Path to a text file
  --text <text>          Inline text to check
  --report <format>      summary or json (default: summary)
  --strict               Exit with code 1 if any file fails
  --quiet                One result line per file
  --fix                  Ask the model to fix the failed checks (needs an API key)
  --output-file <path>   Save the JSON report to a file
```

### `ghost benchmark`

Score one file, or every `.md` and `.txt` file in a folder, with the QA system.

```
Usage: ghost benchmark [options]

Options:
  --file <path>          Content file to benchmark
  --dir <path>           Directory of files to benchmark
```

### `ghost craft`

Show the 15 writing moves with their examples and sources. Add a content type to see the five used for it.

```
ghost craft
ghost craft email
```

### `ghost profile`

Manage voice profiles.

```
Usage: ghost profile [command]

Commands:
  list                   List all voice profiles
  show <name>            Show profile details
```

---

## Content Types

| Type | CLI Flag | Description | Default Length |
|------|----------|-------------|---------------|
| Blog Post | `blog` | Long-form expert content for websites/Substack | 1200 words |
| LinkedIn Post | `linkedin` | Professional thought leadership, scroll-stopping | 200 words |
| Reddit Post | `reddit` | Peer-level knowledge sharing, community voice | 400 words |
| Reddit Comment | `reddit-comment` | Direct response, casual, specific | 150 words |
| Substack Article | `substack` | Newsletter-style, personal, serial | 1500 words |
| White Paper | `whitepaper` | Data-backed, authoritative, structured | 3000 words |
| Email | `email` | Direct, no filler, action-oriented | 150 words |
| Instagram Caption | `instagram` | Visual-first, personality-forward | 150 words |
| Facebook Post | `facebook` | Engaging, shareable, community | 200 words |
| X/Twitter | `twitter` | Punchy, opinionated, thread-ready | 280 chars |
| Website Copy | `website` | Conversion-focused, clear, benefit-led | 500 words |
| Reply/Response | `reply` | Context-matched, value-adding | 100 words |

Each content type has a dedicated playbook in `docs/wiki/04-content-type-playbooks.md` with the voice, structure and rules for it.

---

## The 40-Point QA System

Every draft runs through 40 checks. **@@M@@ are measured** from the text itself. The others are reminders, like checking a source or disclosing AI help, because no script can check them honestly. Reminders show as `i` and never count toward the score.

A draft passes with zero hard fails and no more than 3 soft fails (both set in `config/default.yaml`). The averages need 250 words or more, so a short post is scored on fewer checks. Repeated beats, punch lines and matching sentences are checked at any length, and the report shows you the lines.

### What the measured checks look at

| Area | What it looks at |
|------|------------------|
| **Rhythm** | A choppy passage anywhere in the piece, punch lines, sentences or paragraphs built the same way, sentence and paragraph variety |
| **Repetition** | Several sentences in a row that open the same way, runs of threes |
| **Stock language** | 130 stock phrases, overused words, stiff thesaurus words |
| **Chatbot leftovers** | "As an AI", "I hope this helps", mirrored "it's not X, it's Y" lines |
| **Your field** | The terms you list in `qa.domain_terms` |
| **Hygiene** | Hidden characters and odd spacing |

### How the checks score published writing

| Text (kept out of the tuning) | Pass |
|---|---|
| News articles | 97% (2,009 of 2,074) |
| Book, magazine and newspaper samples | 88% (891 of 1,016) |
| Our own older AI-assisted blog drafts | 7% (6 of 86) |

78 of those 86 drafts were choppy somewhere. The books that fail are mostly diaries, dialogue, indexes and catalogs. Numbered steps and bullets written as full sentences count as writing. Passing doesn't mean a draft is good, true or written by a person. It means the draft doesn't have the habits these checks look for.

No check can promise a result from any AI detector. They change often, and research shows they misread writing by non-native English speakers. Use the score to improve a draft, not as proof of who wrote it.

Full documentation: `docs/wiki/03-the-40-checks-explained.md`

### Use it in CI or a git hook

`ghost check` takes files, a pipe or `--text`. Add `--strict` to exit with code 1 when a file fails.

```bash
ghost check docs/*.md --strict --quiet
cat draft.txt | ghost check --report json
```

As a GitHub Action:

```yaml
- uses: actions/checkout@v4
- uses: itallstartedwithaidea/writing-agent@v3.1.0
  with:
    files: "docs/**/*.md README.md"
    strict: "true"
```

---

## Platform Adapters

Adapters format output for each publishing destination:

### Microsoft Word

```bash
ghost write --type whitepaper --output docx --output-file report.docx
```

Writes a .docx file with headings, bullet lists, bold and italic.

### Social Platforms

```bash
# LinkedIn — auto-formats with line breaks, no hashtag spam
ghost write --type linkedin --topic "..." 

# Reddit — markdown formatted, includes TL;DR for long posts
ghost write --type reddit --topic "..."

# Instagram — caption with strategic hashtags at end
ghost write --type instagram --topic "..."
```

---

## Voice Profiles

A voice profile says how you think and talk. Profiles are stored in `config/voice-profiles.yaml`.

### Default Profile: John Williams

```yaml
john-williams:
  name: "John Williams"
  background: "Works in paid media and runs an agency. Has spent more than 15 years on Google Ads, and has published in Search Engine Land and PPC Hero."
  tone_anchors:
    - "Talks to one person who runs a business or an ad account, and starts with their situation"
    - "Goes back to the customer before the number, then asks what happened afterward. Did they buy? Did anybody call them back?"
    - "Explains why something matters before giving the step"
    - "Gives advice as advice: I'd check this first, because..."
    - "Takes a position, gives the other side its fair point and says when not to do it"
    - "Says so when he isn't sure or got something wrong"
    - "Connects one thought to the next in natural paragraphs. Uses contractions and everyday words like somebody and folks"
    - "Keeps an offer an offer. I can isn't I will"
  vocabulary:
    # Used when the topic calls for them. Nobody needs all of these in one post.
    domain_terms: ["Performance Max", "impression share", "search terms", "conversion tracking", "target CPA", "ROAS", "Smart Bidding", "GA4"]
    signature_phrases: []
    avoid: ["synergy", "leverage", "holistic", "paradigm", "delve", "streamline", "game-changer", "robust", "seamlessly", "here's the thing"]
```

### Creating Custom Profiles

Add an entry to `config/voice-profiles.yaml`, using `john-williams` as the template, then pass its name with `--voice`. `ghost profile list` shows every profile.

---

## Configuration

### `config/default.yaml`

```yaml
# Ghost Protocol Configuration
version: "3.1.0"

# LLM Provider
llm:
  provider: "anthropic"
  model: "claude-sonnet-5-5"
  max_tokens: 16000

# QA System
qa:
  enabled: true
  max_revision_loops: 3           # Max times content loops back for fixes
  hard_fail_threshold: 0          # Max hard fails allowed (0 = zero tolerance)
  soft_fail_threshold: 3          # Max soft fails allowed
  
# Detection Testing
detectors:
  enabled: true
  require_all_pass: true          # All detectors must score below threshold
  max_ai_probability: 30          # Global threshold (override per detector)
  providers:
    gptzero:
      enabled: true
      threshold: 30
    pangram:
      enabled: true
      threshold: 30
    originality:
      enabled: false              # Requires paid API
      threshold: 30

# Content Defaults
content:
  default_voice: "john-williams"
  default_output: "markdown"
  
# AI Phrase Kill List
phrases:
  zero_tolerance: true            # Any blacklisted phrase = hard fail
```

---

## Wiki & Examples

### Wiki Pages

The full wiki is in `docs/wiki/`:

| Page | Contents |
|------|----------|
| [01 - Getting Started](docs/wiki/01-getting-started.md) | Installation, first run, basic configuration |
| [02 - Architecture Deep Dive](docs/wiki/02-architecture-deep-dive.md) | 5-stage pipeline, agent roles, data flow |
| [03 - The 40 Checks Explained](docs/wiki/03-the-40-checks-explained.md) | Every check, and what to do if it fails |
| [04 - Content Type Playbooks](docs/wiki/04-content-type-playbooks.md) | Voice, structure and rules for each type |
| [05 - Voice Profiles](docs/wiki/05-voice-profiles.md) | Creating, importing, and tuning voice profiles |
| [06 - Platform Adapters](docs/wiki/06-platform-adapters.md) | Word, HTML and social formatting |
| [07 - Integration Guide](docs/wiki/07-integration-guide.md) | Connecting to advertising-hub, ContextOS, MCP servers |
| [08 - Examples & Outputs](docs/wiki/08-examples-and-outputs.md) | Real drafts with the facts they were given |
| [09 - Research & Citations](docs/wiki/09-research-and-citations.md) | All 50+ sources with full academic citations |
| [10 - Troubleshooting](docs/wiki/10-troubleshooting.md) | Common issues and fixes |
| [11 - The Craft Library](docs/wiki/11-craft-library.md) | The books and news behind the ranges, results and limits |

### Example Outputs

The `examples/outputs/` directory contains drafts from this version, with the facts each one was given:

```
examples/outputs/
├── blog-post-before-after.md
├── linkedin-post-before-after.md
└── reddit-and-email-before-after.md
```

---

## Journalism Research (v2.0)

Version 2 came from reading 40+ articles by hand. The notes below are still useful for ideas, but they're one reader's notes. Since v3.0 the checks use the measured ranges instead.

### What Real Writers Do (That AI Doesn't)

| Pattern | Real Writing | AI Writing |
|---|---|---|
| **Paragraph length** | 1-2 sentences (news), varies wildly (features) | 3-5 sentences, suspiciously uniform |
| **Sentence length** | 7-52 word range within one article | 15-25 words consistently |
| **Opening** | Scene, specific fact, or news lede | "In today's rapidly evolving..." |
| **Transitions** | Abrupt jumps, section breaks, "But." | "That said," "So what does this mean?" |
| **Data** | 15.2%, $36.8M, 0-for-5 in 23 possessions | "significant increase," "the data shows" |
| **Metaphors** | One and done. Never referenced again. | One metaphor threaded through entire piece |
| **Voice** | 2-3 specific personality moments per 800 words | Personality markers in every paragraph |
| **Endings** | Quote, specific fact, or just stops | Summary list or "What's the takeaway?" |
| **Concessions** | Includes info that complicates the thesis | Every point reinforces the thesis |
| **Attribution** | Named experts with titles and roles | "Experts say," "Industry leaders agree" |

### Sources Analyzed

- **Harvard Business Review** — Opening patterns, tension-before-resolution, one-word pivot sentences
- **Harvard Gazette** — Source-driven voice, academic framing without jargon, colon-before-surprise
- **ESPN (Bill Barnwell)** — Radical sentence length oscillation, evidence-first-conclusion-second, inline charting methodology
- **CNN Business** — Wire service lede structure, appositive-heavy context loading, honest attribution of uncertainty
- **Yahoo Finance / Motley Fool** — Setup-surprise structure, precise financial data as narrative
- **Search Engine Land** — Action-oriented blurbs, specific product names, balanced positive/negative findings
- **Search Engine Journal** — Functional headlines, practitioner voice, specific metrics inline

---

## Research & Citations

Ghost Protocol is built on research from 50+ sources plus the v2 journalism corpus. Full academic citations are in `docs/wiki/09-research-and-citations.md`.

### Key Academic Papers

1. **Mitchell, E., Lee, Y., Khazatsky, A., Manning, C.D., & Finn, C.** (2023). DetectGPT: Zero-Shot Machine-Generated Text Detection using Probability Curvature. *ICML 2023*. [arXiv:2301.11305](https://arxiv.org/abs/2301.11305)

2. **Bao, G., Zhao, Y., Teng, Z., Yang, L., & Zhang, Y.** (2023). Fast-DetectGPT: Efficient Zero-Shot Detection of Machine-Generated Text via Conditional Probability Curvature. *ICLR 2024*. [arXiv:2310.05130](https://arxiv.org/abs/2310.05130)

3. **Liang, W., Yuksekgonul, M., Mao, Y., Wu, E., & Zou, J.** (2023). GPT Detectors are Biased Against Non-Native English Writers. *Patterns, 4(7)*. [arXiv:2304.02819](https://arxiv.org/abs/2304.02819)

4. **Hans, A., Schwarzschild, A., Cheber, V., et al.** (2024). Spotting LLMs With Binoculars: Zero-Shot Detection of Machine-Generated Text. *ICML 2024*. [arXiv:2401.12070](https://arxiv.org/abs/2401.12070)

5. **Mustapha, I.K., Osakue, A., & Odiakaose, K.** (2024). StyloAI: Distinguishing AI-Generated Content with Stylometric Analysis. *arXiv*. [arXiv:2405.10129](https://arxiv.org/abs/2405.10129)

6. **Aaronson, S. & Kirchner, T.** (2023). SynthID Text: Watermarking and Identifying Text Generated by Large Language Models. *Nature*. [Google DeepMind](https://deepmind.google/models/synthid/)

7. **Gehrmann, S., Strobelt, H., & Rush, A.M.** (2019). GLTR: Statistical Detection and Visualization of Generated Text. *ACL 2019 System Demonstrations*.

8. **Sheth, A.P., et al.** (2023). Counter Turing Test (CT2): AI-Generated Text Detection is Not as Easy as You May Think. *EMNLP 2023*. [arXiv:2310.05030](https://arxiv.org/abs/2310.05030)

9. **Mikros, G. & Koursaris, S.** (2023). AI-Writing Detection Using an Ensemble of Transformers and Stylometric Features. *CEUR Workshop Proceedings, Vol. 3496*.

10. **Kumarage, T., et al.** (2023). Stylometric Detection of AI-Generated Text in Twitter Timelines. *arXiv*. [arXiv:2303.03697](https://arxiv.org/abs/2303.03697)

### Commercial Tool References

- GPTZero — [gptzero.me](https://gptzero.me) — Perplexity/burstiness methodology
- Pangram Labs — [pangram.com](https://pangram.com) — Deep learning detection
- Grammarly AI Detector — [grammarly.com/ai-detector](https://grammarly.com/ai-detector) — RAID #1 benchmark
- Winston AI — [gowinston.ai](https://gowinston.ai) — Multi-language detection
- Originality.ai — [originality.ai](https://originality.ai) — Combined AI + plagiarism detection
- QuillBot AI Detector — [quillbot.com](https://quillbot.com) — AI-generated vs AI-enhanced distinction
- Google SynthID — [ai.google.dev/responsible/docs/safeguards/synthid](https://ai.google.dev/responsible/docs/safeguards/synthid) — Open-source text watermarking

### Bias & Ethics Studies

- Stanford HAI — "AI-Detectors Biased Against Non-Native English Writers" (2023)
- Proofademic — "Understanding False Positives in AI Detection" (2025)
- University of San Diego Legal Research Center — "Problems with AI Detectors" (2024)

---

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines. Key areas where contributions are welcome:

- **New platform adapters** (TikTok, Discord, Slack, etc.)
- **Voice profile templates** for different industries
- **Additional checks**, tested against published writing first
- **Detector API integrations** for new detection tools
- **Language support** beyond English
- **Benchmark datasets** for testing

---

## License

MIT License. See [LICENSE](LICENSE) for details.

---

## Disclaimer

Writing Agent is designed to help writers produce authentic, high-quality content. It is not for academic dishonesty, fraud, or passing off AI text where a school, publisher or platform requires disclosure. The tool's purpose is to ensure AI-assisted writing maintains the quality, voice, and authenticity that readers expect and deserve. Use responsibly.

---

<p align="center">
  <strong>Built by <a href="https://itallstartedwithaidea.com">It All Started With An Idea</a></strong><br>
  <em>Try it on <a href="https://ahmeego.com/tools/writing-agent/">ahmeego.com</a></em>
</p>

# 02 — Architecture Deep Dive

## System Overview

Writing Agent is a **5-agent pipeline** where each agent handles one stage of the content creation process. The architecture is designed to be modular — each agent can be changed on its own.

```
INPUT (topic, type, voice)
    │
    ▼
┌──────────────┐
│ PROFILE AGENT │  ← Loads content type playbook + voice profile
│ (Simba-class) │  ← Picks craft notes for the type
└──────┬───────┘  ← Builds system prompt for Writer
       │
       ▼
┌──────────────┐
│ WRITER AGENT  │  ← Generates content via LLM
│ (Nemo-class)  │  ← Uses only the facts it was given
└──────┬───────┘  ← Handles revision loops on QA failure
       │
       ▼
┌──────────────┐     ┌──────────────┐
│   QA AGENT    │────▶│   REVISION   │──── Back to Writer Agent
│(Baymax-class) │FAIL │    LOOP      │     (max 3 iterations)
└──────┬───────┘     └──────────────┘
       │ PASS
       ▼
┌──────────────┐
│ADAPTER AGENT  │  ← Formats for target platform
│ (Elsa-class)  │  ← Markdown, DOCX, HTML, LinkedIn, Reddit, etc.
└──────┬───────┘
       │
       ▼
┌──────────────┐
│ POLISH AGENT  │  ← Unicode normalization
│(Mowgli-class) │  ← Whitespace cleanup
└──────┬───────┘  ← Hidden marker stripping
       │
       ▼
┌──────────────┐
│  DETECTORS   │  ← Optional: GPTZero, Pangram, Originality APIs
│  (Triple-    │  ← All must score <30% AI probability
│   Check)     │  ← If any fail, content is flagged for review
└──────┬───────┘
       │
       ▼
OUTPUT (text, QA report, detection scores)
```

## Agent Details

### Profile Agent (Stage 1) — "Simba-class"

**Purpose:** Classifies the content request and assembles the generation brief.

**Inputs:** Content type, topic, context, voice profile name, target length
**Outputs:** Complete profile object with system prompt and platform rules

**What it does:**
- Looks up the content type definition (12 types supported)
- Loads the named voice profile from `config/voice-profiles.yaml`
- Picks five craft notes that suit the content type from `config/craft-notes.yaml`
- Identifies platform constraints (character limits, formatting conventions)
- Builds the system prompt that includes the honesty rules, the voice profile, the craft notes and the phrases to avoid

**Why it's built this way:** Your voice profile comes first. The craft notes teach a move, and a white paper needs different moves than a Reddit comment.

---

### Writer Agent (Stage 2) — "Nemo-class"

**Purpose:** The core content generation engine.

**What it does:**
- Sends the profile's system prompt + user prompt to the configured LLM
- The system prompt puts honesty first: use only the supplied facts, never invent a client, story, number or quote, and leave an `[ADD: ...]` note where something is missing
- Handles revision loops: receives specific QA failures and makes targeted surgical edits

**Why it's built this way:** Version 2 asked for anecdotes and metrics in every draft, so the model invented them. A revision may not add facts either.

---

### QA Agent (Stage 3) — "Baymax-class"

**Purpose:** Compares the draft with published writing.

**What it does:**
- Runs all 40 checks against the generated text
- Each check returns `pass`, `soft_fail`, `hard_fail` or `info` (a reminder that isn't scored)
- Aggregates results: content passes if 0 hard fails and ≤3 soft fails
- If content fails, identifies specific failures with fix instructions
- Failed content loops back to the Writer Agent for targeted revision (max 3 loops)

**Basis:** The ranges in `config/craft-baseline.json` were measured from published books and news articles. See [11 — The Craft Library](11-craft-library.md) for the method and [03 — The 40 Checks Explained](03-the-40-checks-explained.md) for each check.

---

### Adapter Agent (Stage 4) — "Elsa-class"

**Purpose:** Formats content for the target publishing platform.

**Supported outputs:**
- **Markdown** — Standard markdown formatting
- **DOCX** — Microsoft Word document with styles, headers, TOC
- **HTML** — Clean HTML with semantic markup
- **LinkedIn** — Platform-specific line break formatting
- **Reddit** — Reddit markdown with TL;DR conventions
- **Instagram** — Caption with hashtag block
- **Plain text** — Stripped formatting for emails and responses

---

### Polish Agent (Stage 5) — "Mowgli-class"

**Purpose:** Cleans up spacing and hidden characters.

**What it does:**
- Strips invisible Unicode characters (zero-width spaces, BOM, soft hyphens)
- Normalizes whitespace (double spaces, triple newlines)
- Removes any formatting artifacts from the LLM output
- This is the "metadata hygiene" step — QA Check #20

---

## Integration Architecture

Ghost Protocol is designed to plug into the `itallstartedwithaidea` ecosystem:

| Repo | Integration Point | Data Flow |
|------|-------------------|-----------|
| `advertising-hub` | Ghost Protocol registers as agent #26+ | Content creation within ad management workflows |
| `google-ads-mcp` | 23 MCP tools provide campaign context | Real metrics for authentic content (specific ROAS numbers, campaign names) |
| `ContextOS` | Unified context layer | Voice profiles persist across sessions; content history prevents repetition |
| `intel-harvester` | Business discovery pipeline | Competitor content analysis feeds unique angles into topic discovery |
| `google-ads-audit-engine` | 250-point audit data | Audit findings become proof points in white papers and blog posts |

### How Context Flows

```
intel-harvester ──▶ Topic/angle suggestions
                         │
google-ads-mcp  ──▶ Real campaign metrics
                         │
                    ┌────▼────┐
                    │  Ghost   │
                    │ Protocol │
                    └────┬────┘
                         │
ContextOS ◀──── Voice profile + content history
                         │
advertising-hub ◀── Published content tracking
```

The key insight: **the more real data flows into Ghost Protocol, the better the draft gets.** Real metrics, real campaign names and real context are things no generic prompt knows, and they are what make writing specific and useful.

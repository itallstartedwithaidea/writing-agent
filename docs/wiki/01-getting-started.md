# 01 — Getting Started

## Prerequisites

- **Node.js 20+** — [Download](https://nodejs.org/)
- **An Anthropic API key** — for `ghost write` and `ghost check --fix`
- **Optional: Detector API keys** — GPTZero, Pangram, and/or Originality.ai for triple-checking

## Installation

```bash
# Clone
git clone https://github.com/itallstartedwithaidea/writing-agent.git
cd writing-agent

# Install dependencies
npm install

# Link CLI globally (so you can run `ghost` from anywhere)
npm link

# Create your local config (gitignored — safe for API keys)
cp config/default.yaml config/local.yaml
```

## Configuration

Edit `config/local.yaml`:

```yaml
llm:
  provider: "anthropic"
  api_key: "sk-ant-your-key-here"
  model: "claude-sonnet-5-5"

detectors:
  enabled: true  # Set to true once you have API keys
  providers:
    gptzero:
      api_key: "your-gptzero-key"
    pangram:
      api_key: "your-pangram-key"
```

Or use environment variables:
```bash
export ANTHROPIC_API_KEY="sk-ant-your-key-here"
export GPTZERO_API_KEY="your-gptzero-key"
```

## Your First Run

### Generate a LinkedIn post
```bash
ghost write --type linkedin --topic "Why vanity metrics are killing your ad campaigns"
```

### Check existing text against the 40-point QA system
```bash
ghost check --text "Paste your content here to see how it scores"
```

### Check a file
```bash
ghost check --file my-blog-post.md
```

### See what voice profiles are available
```bash
ghost profile list
```

## What Happens Under the Hood

When you run `ghost write`, five agents execute in sequence:

1. **Profile Agent** loads the content type rules and your voice profile
2. **Writer Agent** writes the draft from your facts, in your voice
3. **QA Agent** runs all 40 checks — if anything fails, the content loops back to the Writer for targeted fixes (up to 3 revision loops)
4. **Adapter Agent** formats for your target platform
5. **Polish Agent** cleans up spacing and hidden characters

You still need to read it. Fill in any `[ADD: ...]` notes, check the facts and change whatever you wouldn't say.

## Next Steps

- Read [02 — Architecture Deep Dive](02-architecture-deep-dive.md) to understand the pipeline
- Read [03 — The 40 Checks Explained](03-the-40-checks-explained.md) for the full QA breakdown
- Check [04 — Content Type Playbooks](04-content-type-playbooks.md) for platform-specific guides
- Read [11 — The Craft Library](11-craft-library.md) to see where the ranges come from
- See [08 — Examples & Outputs](08-examples-and-outputs.md) for real drafts

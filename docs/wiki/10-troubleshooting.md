# 10 — Troubleshooting

## Common Issues

### "API key not configured"
Set your API key in `config/local.yaml` or via environment variable:
```bash
export ANTHROPIC_API_KEY="sk-ant-your-key"
```

### A detector still flags the draft
Detectors change often and get it wrong, and this tool doesn't try to beat them. If you wrote it with AI help, say so wherever that's required. To make the draft better, run `ghost check --file content.md` and read what failed.

### The draft has `[ADD: ...]` notes in it
The agent needed a fact, story or number you didn't give it. Fill it in, or cut the sentence. More detail in `--context` or `--context-file` means fewer notes.

### The draft fails Choppy Rhythm
Join sentences that belong to the same thought. The check fails when sentences average under 11 words and are nearly all the same length. If short sentences are how you write, turn the hard fail into a pass by raising `qa.hard_fail_threshold`.

### QA keeps looping without converging
The max revision loop default is 3. If content can't pass after 3 revisions:
1. Check if the topic is too general to say anything about
2. Put your facts in `--context`
3. Try a different `--tone` override
4. Make the topic more specific

### Detector API errors
- Check API key validity
- GPTZero: Free tier has rate limits (10 requests/day)
- Pangram: Requires account verification
- Originality.ai: Paid API only (0.01¢ per 100 words)

### Content sounds "off" for the platform
Make sure you're using the right `--type` flag. A `--type blog` voice sounds very different from `--type reddit-comment`. The profile agent loads completely different rules for each.

## Using Your Own Baseline

If you write in a field that sounds nothing like news or books, measure your own ranges. See [11 — The Craft Library](11-craft-library.md).

## Getting Help

- Open an issue on GitHub
- Include: content type, QA report and the text (or a representative sample)

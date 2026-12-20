# 03 — The 40 Checks Explained

This page is generated from the code by `node scripts/checks-doc.js`, so it always matches what the checks do.

## Scoring

- **PASS**: the check is satisfied.
- **SOFT FAIL**: a minor issue. A draft can ship with up to 3 (set `qa.soft_fail_threshold`).
- **HARD FAIL**: fix before shipping (set `qa.hard_fail_threshold`).
- **REMINDER** (`i`): something no script can check honestly from the text, like a plagiarism scan or disclosing AI help. Reminders never count toward the score.

With the default config, 28 of the 40 checks are measured (#25 also counts once you set `qa.domain_terms`). The score is the number of measured checks that pass.

## What the checks are, and are not

The checks look for habits readers notice in AI drafts: uniform sentences, stock phrases, lists of three, tidy conclusions, no opinions. Several are based on signals described in detector research (GPTZero, GLTR, DetectGPT, Binoculars). They are rough text statistics, not a detector, and they can't tell you what any detector will say. Detectors also misread writing by non-native English speakers (Liang et al., 2023), so don't treat any score as proof of who wrote something.

## All 40 checks

| # | Check | Kind | What to do if it fails |
|---|-------|------|------------------------|
| 1 | Perplexity Score | Measured | Replace predictable words with less obvious synonyms. Add domain-specific vocabulary and unexpected adjectives. |
| 2 | Burstiness Score | Measured | Mix very short sentences (3-6 words) with long ones (30+ words). Add sentence fragments for emphasis. |
| 3 | Token Distribution | Measured | Ensure at least one very short and one very long sentence per 300 words. |
| 4 | Log Probability Curvature | Measured | Vary how sentences begin. Don't start multiple sentences the same way. Use inversions, questions, and fragments. |
| 5 | Cross-Perplexity Ratio | Measured | Improve burstiness and perplexity scores — this check follows. |
| 6 | N-gram Novelty | Measured | Replace these phrases immediately. |
| 7 | Entropy Level | Measured | Vary paragraph lengths more dramatically. Mix 1-sentence paragraphs with 5+ sentence blocks. |
| 8 | Generic Structure | Measured | Add personal anecdotes and specific metrics. Use first person with experiential detail. |
| 9 | Natural Sentence Starts | Measured | Start more sentences with And/But/So/Because. Include deliberate sentence fragments. |
| 10 | Overall Pattern Mix | Measured | Fix the failing individual checks. |
| 11 | Model Catchphrases | Measured | Remove patterns that fingerprint to a specific LLM. Rewrite flagged phrases. |
| 12 | Model Catchphrases (Summary) | Measured | Ensure no single model's writing patterns dominate. |
| 13 | Stylometric Fingerprint | Measured | Use more diverse vocabulary. Avoid repeating the same words. |
| 14 | Lexical Diversity | Measured | Include more words that appear only once. Use synonym variation aggressively. |
| 15 | Readability Variance | Measured | Adjust average sentence length. Mix complex and simple sentences. |
| 16 | Syntactic Variety | Measured | Add rhetorical questions, occasional exclamatory emphasis, and conjunction starters. |
| 17 | AI Phrase Blacklist | Measured | Remove and replace. |
| 18 | Emotional Authenticity | Measured | Add genuine opinions, frustrations, or excitement. Include at least one tonal shift. |
| 19 | Rewrite, Don't Paste | Reminder | Ensure every sentence is reconstructed, not passed through from another AI output. |
| 20 | Metadata Hygiene | Measured | Strip all invisible Unicode characters. Run through plain text normalization. |
| 21 | Running Score | Measured | Fix the failing checks above. |
| 22 | Sentence-Level Clean | Measured | Rewrite any uniformly-structured sentences. |
| 23 | Plagiarism Scan | Reminder | Use Copyscape or Originality.ai plagiarism scan before publishing. |
| 24 | Thesaurus Words | Measured | Swap stiff thesaurus words (albeit, henceforth) for plain ones. |
| 25 | Your Field's Terms | Reminder | Add qa.domain_terms to your config. |
| 26 | Sentence Depth | Measured | Maintain expert-level vocabulary and sentence complexity. |
| 27 | Write What You Know | Reminder | Write within areas of genuine expertise. |
| 28 | Enough Length | Measured | For content under 300 chars, add specific details and personal references. |
| 29 | Vary Your Approach | Reminder | Vary writing techniques across pieces. Don't become formulaic. |
| 30 | Idioms and Local References | Reminder | Use idioms and culturally-specific references. |
| 31 | Mixed-Authorship Consistency | Measured | Ensure consistent voice throughout. Don't patch AI text into human text. |
| 32 | Detector APIs | Reminder | Configure detector APIs in config/local.yaml for automated testing. |
| 33 | Plain Text Normalization | Measured | Normalize whitespace before publishing. |
| 34 | Platform Formatting | Reminder | Format directly in target platform when possible. |
| 35 | Benchmark | Reminder | Periodically test against new detectors. |
| 36 | Vocabulary Range | Measured | Use more varied, specific words. |
| 37 | First-Person Voice | Measured | Ensure core ideas and voice are authentically yours. |
| 38 | Disclosure | Reminder | Ideas and expertise must be authentically yours. |
| 39 | Keep Your Notes | Reminder | Maintain draft progression for defensibility. |
| 40 | Your Ideas, Your Facts | Reminder | Never publish first-pass AI output. Always reconstruct. |

## Check #25: your field's terms

List the terms people in your field actually use under `qa.domain_terms` in your config. If the list is empty, #25 is a reminder and isn't scored.

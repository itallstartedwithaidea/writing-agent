# Changelog

All notable changes to Writing Agent will be documented in this file.

## [3.1.1] — 2026-12-24

### Fixed
- A greeting, a sign-off or a title on its own line no longer counts as a punch line.
- Dates like "Jan. 5" don't end a sentence, and "No." only counts as an abbreviation when a number follows it.

## [3.1.0] — 2026-12-24

### Added
- Punch Lines (#29) and Matching Sentences (#35), which replace two reminders. 22 of the 40 checks are now measured.
- `ghost write --sample-file`, so a draft can follow your own writing.

### Changed
- Choppy Rhythm looks for one bad passage as well as the average, and works on short posts. The report and the revision step quote the lines.
- Drafts are told to put the reason first, skip punch-line endings and avoid explaining a set of things with matching sentences. They're also told not to offer or promise anything for the writer.
- On the held-out samples, 97% of news articles and 88% of book samples pass.

### Fixed
- Numbered steps and bullets written as full sentences are now measured. The checks used to skip every list, so choppy steps passed unseen. Short labels and fragments are still left out. The published ranges were measured again the same way.

## [3.0.0] — 2026-12-24

### Changed
- The checks compare a draft with ranges measured from samples of 2,092 public-domain books, magazines and newspaper works and 4,088 Wikinews articles. The old checks failed 98% of the book samples and all 88 news articles we tried. On samples kept out of the tuning, 96% of books and 98% of news now pass.
- Drafts use only the facts you supply. The prompts no longer ask for anecdotes, metrics, sports analogies, tangents or odd contractions, and a revision can't add facts. Missing details become `[ADD: ...]` notes.
- Several checks have new names and the measured count changed, so scores from 2.x don't compare.
- Rhythm is only measured on 250 words or more.
- Sample voice profiles have no catchphrases, and `structural_habits` is no longer read.
- The example outputs are real drafts from this version. The old ones had client results and detector scores with no source.

### Added
- Choppy Rhythm, a hard fail when sentences are both short and all the same length.
- 15 craft notes with public-domain examples, and `ghost craft` to read them.
- `ghost write --context-file`.
- `scripts/build-baseline.js` to measure ranges from your own samples.
- Wiki page 11, with the sources, method, results and limits.

### Fixed
- Stock phrases match whole words, so "Fosters" no longer counts as "foster".

## [2.2.0] — 2026-12-20

### Changed
- The score now counts only checks that measure the text. 12 checks always returned "pass" no matter what you gave them. They're now reminders (shown as `i`) and don't count, so a report reads "18/28 measured checks pass" instead of a padded score out of 40.
- Checks are named for what they look at. Names about beating detectors ("Model Attribution Evasion", "Non-Native Bias Exploit", "False Positive Rate Exploitation", "Watermark Stripping") are gone.
- The README, translations, wiki and package description no longer call the output undetectable or say it passes specific detectors.
- Check #25 used to fail any text without Google Ads terms. It now looks for the terms you list under `qa.domain_terms`, and is a reminder when the list is empty.

### Added
- `ghost check` takes several files, `-` for stdin, or a pipe.
- `--strict` exits with code 1 when a file fails, for CI and git hooks. `--quiet` prints one line per file.
- A GitHub Action (`action.yml`) that checks Markdown files in a pull request.
- `scripts/checks-doc.js` writes the checks wiki page from the code.
- Tests for scoring, check names, domain terms and the CLI.

### Removed
- The "Direct Publishing (Coming Soon)" section. None of it was built.

## [2.1.0] — 2026-12-10

### Fixed
- CI had never run because `ci.yml` was not valid YAML. Tests, lint and a benchmark of the example outputs now run on Node 20, 22 and 24.
- The default model was retired. It is now `claude-sonnet-5-5`, and `temperature` is sent only if you set it.
- A declined or cut-off reply now gives a clear error instead of passing as finished content.
- `--output docx` writes a real Word file. Before, it saved plain text with a `.docx` name.
- `ghost benchmark` and `ghost check --fix` now do what they say. Before, they did nothing.
- Commands that don't call the model, such as `--dry-run`, no longer need an API key.
- Updated dependencies with known vulnerabilities.

### Removed
- The detection score table in the wiki docs. It had no source.
- Options that were listed but never built: `--output gdocs`, `--detectors`, and `ghost profile create`, `import` and `export`. The docs no longer mention them or `ghost calibrate`.

## [1.0.0] — 2026-03-16

### Added
- Initial release
- 5-agent pipeline architecture (Profile, Writer, QA, Adapter, Polish)
- 40-point QA system mapped to known AI detection vectors
- 12 content type playbooks (blog, LinkedIn, Reddit, Substack, whitepaper, email, Instagram, Facebook, Twitter, website copy, reply, Reddit comment)
- 4 voice profiles (john-williams, agency-professional, coaching-voice, technical-docs)
- AI phrase blacklist with 120+ flagged phrases
- Text analysis engine (perplexity proxy, burstiness, type-token ratio, hapax ratio, syntactic analysis)
- Multi-detector API client (GPTZero, Pangram, Originality.ai)
- CLI tool with `write`, `check`, `benchmark`, `calibrate`, and `profile` commands
- Output formats: markdown, DOCX, HTML, Google Docs, plain text
- Full wiki documentation (10 pages)
- Before/after examples for LinkedIn, blog, Reddit, and email
- Research citations from 50+ academic and commercial sources
- Integration architecture for advertising-hub, google-ads-mcp, ContextOS, intel-harvester

### Research Basis
- DetectGPT (Mitchell et al., 2023) — Log probability curvature
- Binoculars (Hans et al., 2024) — Cross-perplexity detection
- StyloAI (Mustapha et al., 2024) — 31 stylometric features
- SynthID (Google DeepMind) — Text watermarking
- Liang et al. (2023) — Non-native English speaker bias
- GLTR (Gehrmann et al., 2019) — Token distribution analysis
- CT2 (Sheth et al., 2023) — AI Detectability Index

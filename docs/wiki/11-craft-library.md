# 11 — The Craft Library

The ranges in the checks and the examples in the craft notes come from writing you can legally use and look up yourself.

## Where it came from

| Source | In the library | Long enough to measure | License |
|---|---|---|---|
| [Project Gutenberg](https://www.gutenberg.org/): books, magazines and newspaper works | 2,101 | 2,092 | Public domain in the United States |
| [Wikinews](https://en.wikinews.org/) articles, by Wikinews contributors | 10,318 | 4,088 | [CC BY 2.5](https://creativecommons.org/licenses/by/2.5/) or CC BY, depending on the date |

This repository holds the measurements and 15 short public-domain examples. It doesn't include the books or articles. We left out current books, paywalled news and journals because their licenses don't allow it.

## How the ranges were measured

1. Take one sample per work, up to about 1,000 words for books and news, and split the samples into two halves.
2. Measure sentence length, sentence and paragraph variety, repeated openings, runs of short sentences, word variety, runs of threes and a few others on the first half.
3. Set each range so that nearly all of the published writing falls inside it.
4. Run every check on the second half, which played no part in setting the ranges.

## Results

| Text | Pass |
|---|---|
| News articles (second half) | 96.9% (2,009 of 2,074) |
| Books, magazines and newspaper works (second half) | 87.7% (891 of 1,016) |
| Our own older AI-assisted blog drafts | 7.0% (6 of 86) |

For comparison, the version 2.2 checks passed 2.1% of 2,092 book samples and none of 88 Global Voices news articles. They were asking for fragments, first person and wild swings in sentence length that good writers mostly don't use.

The clearest gap was rhythm. Published writing averages about 22 to 25 words a sentence. Our drafts averaged closer to 11, and all about the same length. Of the 86 drafts, 78 failed Choppy Rhythm.

## Finding the same beat

An average can hide a bad stretch. We had a draft pass every check in 3.0.0 while its numbered steps all landed the same way, so three checks now look at the lines themselves and quote them back to you.

| Check | What it finds | News | Books | Our old drafts |
|---|---|---|---|---|
| Choppy Rhythm (#5) | Six sentences in a row averaging under 9 words, most with nothing connecting them | 0.9% | 8.6% | 90.7% |
| Punch Lines (#29) | Two or more statements of four words or fewer, at over 8 per 1,000 words | 0.3% | 5.9% | 50.0% |
| Matching Sentences (#35) | Three sentences or paragraph openings in a row on the same frame, like "An X is... A Y is..." | 0.0% | 0.2% | 0.0% |

The figures are the share of samples each check flags. We looked at all of the samples and our own old drafts while choosing these three limits, so treat the figures as a description of those samples and not as an independent test. News is the closer match for a blog post or an email. The books get flagged mostly for diaries, dialogue, indexes and catalogs.

## Limits

- The books are mostly from before 1931. That's why the craft notes teach the move and not the style, and why the news articles are in the mix.
- The AI drafts came from one agency's blog. Another writer's drafts may have other habits.
- It's English only.
- Nothing here measures whether a piece is true, useful or interesting. You have to do that.
- A draft can pass and still have a pattern these checks don't know about. Read it out loud.
- It isn't an AI detector. Careful AI writing can pass, and a person can fail.

## Measure your own

Make a JSON file of samples you're allowed to use:

```json
[
  { "group": "books", "half": "fit", "text": "..." },
  { "group": "books", "half": "test", "text": "..." },
  { "group": "news", "half": "fit", "text": "..." },
  { "group": "news", "half": "test", "text": "..." }
]
```

Then run `node scripts/build-baseline.js samples.json`. It writes `config/craft-baseline.json` and prints how much of the test half passes. Use at least a few hundred samples of 250 words or more.

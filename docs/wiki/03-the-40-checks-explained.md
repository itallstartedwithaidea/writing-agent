# 03 — The 40 Checks Explained

This page is generated from the code by `node scripts/checks-doc.js`, so it always matches what the checks do.

## Scoring

- **PASS**: the check is satisfied.
- **SOFT FAIL**: a minor issue. A draft can ship with up to 3 (set `qa.soft_fail_threshold`).
- **HARD FAIL**: fix before shipping (set `qa.hard_fail_threshold`).
- **REMINDER** (`i`): something no script can check honestly from the text, like a plagiarism scan or disclosing AI help. Reminders never count toward the score.

With the default config, 22 of the 40 checks are measured (#25 also counts once you set `qa.domain_terms`). The score is the number of measured checks that pass. Text under 250 words is scored on fewer checks, because it's too short to judge rhythm.

## What the checks are, and are not

The checks look for habits readers notice in rushed or generated drafts: choppy sentences, stock phrases, the same opening again and again, runs of threes. The ranges come from published books and news articles ([11 — The Craft Library](11-craft-library.md)). They are text statistics, not a detector, and they can't tell you what any detector will say. Detectors also misread writing by non-native English speakers (Liang et al., 2023), so don't treat any score as proof of who wrote something.

## All 40 checks

| # | Check | Kind | What it looks at |
|---|-------|------|------------------|
| 1 | Start With a Person | Reminder | Would the reader see their own situation in the first few lines? |
| 2 | Sentence Variety | Measured | Your sentences are nearly all the same length. Join two that belong together with because, so or but, and leave a short one where you want the reader to stop. |
| 3 | Same Length in a Row | Measured | Several sentences in a row are the same length. Combine two of them or cut one. |
| 4 | Same Opening in a Row | Measured | Several sentences in a row start with the same word. Start one with the person or the situation instead. |
| 5 | Choppy Rhythm | Measured | The draft reads like a list of short statements. Connect the ones that belong together with because, so, but or if, and let a thought run when you're explaining something. |
| 6 | Overused Words | Measured | Swap overused words for plain ones. |
| 7 | Paragraph Variety | Measured | Your paragraphs are all about the same size. Let one idea run longer and let a short one stand alone. |
| 8 | Specific Details | Measured | There are very few names or figures here. Add ones you can back up. If you don't have any, ask for them. Never make them up. |
| 9 | Short Sentences in a Row | Measured | A run of very short sentences sounds like a list of slogans. Connect them into one thought. |
| 10 | Mirrored Sentences | Measured | Too many "it's not this, it's that" sentences. Say what it is and move on. |
| 11 | Chatbot Leftovers | Measured | Remove lines that sound like a chatbot talking to you. |
| 12 | Lists of Three | Measured | Too many groups of three. Keep the items that matter, whether that's one, two or five. |
| 13 | Word Variety | Measured | The same words keep coming back. Cut the repeated point before you reach for synonyms. |
| 14 | Long Words | Measured | Too many long words. Use the word you'd say out loud. |
| 15 | Sentence Length | Measured | The average sentence is far shorter or longer than published writing. Read it aloud and split or join where the thought turns. |
| 16 | Asked and Answered | Measured | Too many questions followed right away by a short answer. Leave one and turn the rest into statements. |
| 17 | Stock Phrases | Measured | Replace stock phrases with what you mean. |
| 18 | Dashes | Measured | More dashes than published writers use. Try a period, a comma or a new sentence. |
| 19 | Rewrite, Don't Paste | Reminder | Put AI output in your own words before you use it. |
| 20 | Hidden Characters | Measured | Paste as plain text to remove invisible characters. |
| 21 | Every Claim Has a Source | Reminder | Check each fact, quote and figure against where it came from. |
| 22 | No Invented Experience | Reminder | If the draft says "I tested" or "a client told me," it has to have happened. |
| 23 | Plagiarism Scan | Reminder | Run a plagiarism checker before publishing. |
| 24 | Thesaurus Words | Measured | Swap stiff thesaurus words (albeit, henceforth) for plain ones. |
| 25 | Your Field's Terms | Reminder | Add qa.domain_terms to your config. |
| 26 | Fair to the Other Side | Reminder | Say when your advice doesn't apply and give the other view its best point. |
| 27 | Write What You Know | Reminder | Write within areas you actually know. |
| 28 | Enough Text to Judge | Reminder | Whether there are 250 words of prose, enough to judge rhythm. |
| 29 | Punch Lines | Measured | Work very short statements into the sentence before or after, or cut the ones that only add drama. |
| 30 | Local and Specific | Reminder | A real street, job or customer question beats a general statement. |
| 31 | One Voice Throughout | Reminder | Read it aloud. Does one person say all of it? |
| 32 | Detector APIs | Reminder | Optional detector APIs run separately and are only a rough signal. |
| 33 | Clean Spacing | Measured | Remove extra spaces and tabs. |
| 34 | Platform Formatting | Reminder | The adapter agent formats for the target platform. |
| 35 | Matching Sentences | Measured | Several sentences or paragraphs in a row start the same way. Work them into a paragraph, and say why each one matters. |
| 36 | Explain the Terms | Reminder | Explain a term in the same breath the first time you use it. |
| 37 | First Person When It's Yours | Reminder | Use "I" for your own opinion or experience. A news report may not need it. |
| 38 | Disclosure | Reminder | Disclose AI help wherever a school, publisher, client or platform asks you to. |
| 39 | Keep Your Notes | Reminder | Keep outlines and sources for anything high-stakes. |
| 40 | Your Ideas, Your Facts | Reminder | The ideas, facts and opinions should be yours. |

## Check #25: your field's terms

List the terms people in your field actually use under `qa.domain_terms` in your config. If the list is empty, #25 is a reminder and isn't scored.

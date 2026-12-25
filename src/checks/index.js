/**
 * QA Runner: 40 checks on a draft.
 *
 * Measured checks compare the draft with published writing. The normal range for
 * each number comes from config/craft-baseline.json, which was measured on books,
 * magazines and news articles. A check fails only when the draft does something
 * published writers rarely do.
 *
 * Reminders (status 'info') are things a script can't judge honestly. They never
 * count toward the score.
 *
 * Statuses: pass, soft_fail, hard_fail, info
 */

import fs from 'node:fs';
import { beats, craftStats, phrasesIn, prose, MIN_WORDS } from '../utils/craft-stats.js';

const BASELINE = JSON.parse(fs.readFileSync(new URL('../../config/craft-baseline.json', import.meta.url), 'utf8'));

// Choppy means below both of these.
const CHOPPY = { avgSentence: 11, sentenceSpread: 6.5 };

// Two punch lines or more, at over 8 per 1,000 words. News articles almost never do that.
const PUNCH_RATE = 8;

const whole = n => String(Math.round(n));
const oneDecimal = n => n.toFixed(1);
const percent = n => `${(n * 100).toFixed(0)}%`;

// Number, name, statistic, how to show it, and what to do when it falls outside the range.
const MEASURED = [
  [2, 'Sentence Variety', 'sentenceSpread', oneDecimal, 'Your sentences are nearly all the same length. Join two that belong together with because, so or but, and leave a short one where you want the reader to stop.'],
  [3, 'Same Length in a Row', 'sameLengthRun', oneDecimal, 'Several sentences in a row are the same length. Combine two of them or cut one.'],
  [4, 'Same Opening in a Row', 'sameOpeningRun', oneDecimal, 'Several sentences in a row start with the same word. Start one with the person or the situation instead.'],
  [7, 'Paragraph Variety', 'paragraphSpread', n => n.toFixed(2), 'Your paragraphs are all about the same size. Let one idea run longer and let a short one stand alone.'],
  [8, 'Specific Details', 'details', oneDecimal, 'There are very few names or figures here. Add ones you can back up. If you don\'t have any, ask for them. Never make them up.'],
  [9, 'Short Sentences in a Row', 'shortRun', oneDecimal, 'A run of very short sentences sounds like a list of slogans. Connect them into one thought.'],
  [10, 'Mirrored Sentences', 'mirrored', oneDecimal, 'Too many "it\'s not this, it\'s that" sentences. Say what it is and move on.'],
  [12, 'Lists of Three', 'triples', oneDecimal, 'Too many groups of three. Keep the items that matter, whether that\'s one, two or five.'],
  [13, 'Word Variety', 'wordVariety', percent, 'The same words keep coming back. Cut the repeated point before you reach for synonyms.'],
  [14, 'Long Words', 'longWords', percent, 'Too many long words. Use the word you\'d say out loud.'],
  [15, 'Sentence Length', 'avgSentence', oneDecimal, 'The average sentence is far shorter or longer than published writing. Read it aloud and split or join where the thought turns.'],
  [16, 'Asked and Answered', 'quickAnswers', oneDecimal, 'Too many questions followed right away by a short answer. Leave one and turn the rest into statements.'],
  [18, 'Dashes', 'dashes', oneDecimal, 'More dashes than published writers use. Try a period, a comma or a new sentence.'],
];

const REMINDERS = {
  1: ['Start With a Person', 'Not measured here. Would the reader see their own situation in the first few lines?'],
  19: ['Rewrite, Don\'t Paste', 'Can\'t be measured from the text. Put AI output in your own words before you use it.'],
  21: ['Every Claim Has a Source', 'Not measured here. Check each fact, quote and figure against where it came from.'],
  22: ['No Invented Experience', 'Not measured here. If the draft says "I tested" or "a client told me," it has to have happened.'],
  23: ['Plagiarism Scan', 'Not measured here. Run a plagiarism checker before publishing.'],
  26: ['Fair to the Other Side', 'Not measured here. Say when your advice doesn\'t apply and give the other view its best point.'],
  27: ['Write What You Know', 'Not measured here. Write within areas you actually know.'],
  30: ['Local and Specific', 'Not measured here. A real street, job or customer question beats a general statement.'],
  31: ['One Voice Throughout', 'Not measured here. Read it aloud. Does one person say all of it?'],
  32: ['Detector APIs', 'Not measured here. Optional detector APIs run separately and are only a rough signal.'],
  34: ['Platform Formatting', 'Not measured here. The adapter agent formats for the target platform.'],
  36: ['Explain the Terms', 'Not measured here. Explain a term in the same breath the first time you use it.'],
  37: ['First Person When It\'s Yours', 'Not measured here. Use "I" for your own opinion or experience. A news report may not need it.'],
  38: ['Disclosure', 'Not measured here. Disclose AI help wherever a school, publisher, client or platform asks you to.'],
  39: ['Keep Your Notes', 'Not measured here. Keep outlines and sources for anything high-stakes.'],
  40: ['Your Ideas, Your Facts', 'Not measured here. The ideas, facts and opinions should be yours.'],
};

export class QARunner {
  constructor(config, baseline = BASELINE) {
    this.config = config;
    this.baseline = baseline;
  }

  /**
   * Run all 40 checks.
   * @param {string} text
   * @returns {Object} { passed, score, measured, hardFails, softFails, checks[], failures[] }.
   *   score counts passing checks out of `measured`. 'info' checks aren't scored.
   */
  async runAll(text) {
    const stats = craftStats(text);
    const heard = beats(text);
    const checks = [
      ...MEASURED.map(row => this.compare(stats, ...row)),
      ...Object.entries(REMINDERS).map(([number, [name, detail]]) => ({ number: Number(number), name, status: 'info', detail, fix: detail.replace(/^(Not measured here|Can't be measured from the text)\. /, '') })),
      this.choppyRhythm(stats, heard),
      this.punchLines(heard),
      this.matchingSentences(heard),
      this.stockPhrases(text),
      this.overusedPhrases(text),
      this.chatbotLeftovers(text),
      this.hiddenCharacters(text),
      this.stiffWords(text),
      this.fieldTerms(text),
      this.enoughText(stats),
      this.whitespace(text),
    ].sort((a, b) => a.number - b.number);

    const tally = status => checks.filter(c => c.status === status).length;
    const hardFails = tally('hard_fail');
    const softFails = tally('soft_fail');
    return {
      passed: hardFails <= (this.config.qa?.hard_fail_threshold ?? 0) && softFails <= (this.config.qa?.soft_fail_threshold ?? 3),
      score: tally('pass'),
      measured: checks.length - tally('info'),
      hardFails,
      softFails,
      checks,
      failures: checks.filter(c => c.status === 'soft_fail' || c.status === 'hard_fail'),
    };
  }

  /** One number from the draft against the range published writers stay in. */
  compare(stats, number, name, key, show, fix) {
    const value = stats?.[key];
    if (value === null || value === undefined) {
      return { number, name, status: 'info', detail: `Not enough text to measure (needs about ${MIN_WORDS} words of prose)`, fix };
    }
    const { low, high, typical } = this.baseline.ranges[key];
    const outside = (low !== undefined && value < low) || (high !== undefined && value > high);
    const range = low !== undefined && high !== undefined ? `${show(low)} to ${show(high)}` : low !== undefined ? `at least ${show(low)}` : `at most ${show(high)}`;
    return {
      number, name, fix,
      status: outside ? 'soft_fail' : 'pass',
      detail: `${show(value)} (published writing: ${range}; typical ${show(typical.books)} in books, ${show(typical.news)} in news)`,
    };
  }

  /**
   * Short sentences that are also all the same length. On its own, either one is
   * fine. Together they're rare in published writing and common in AI drafts.
   * It fails for the whole piece or for one passage, and shows the passage.
   */
  choppyRhythm(stats, { choppy: passage }) {
    const base = { number: 5, name: 'Choppy Rhythm', fix: 'The draft reads like a list of short statements. Connect the ones that belong together with because, so, but or if, and let a thought run when you\'re explaining something.' };
    if (passage) {
      const lines = passage.join(' ');
      return { ...base, status: 'hard_fail', detail: `These six sentences in a row keep the same beat: "${lines}"`, fix: `${base.fix} Put the reason first and let the next sentence need it. Start with this passage: "${lines}"` };
    }
    if (!stats) return { ...base, status: 'info', detail: `Not enough text to measure (needs about ${MIN_WORDS} words of prose)` };
    const choppy = stats.avgSentence < CHOPPY.avgSentence && stats.sentenceSpread < CHOPPY.sentenceSpread;
    return { ...base, status: choppy ? 'hard_fail' : 'pass', detail: `${oneDecimal(stats.avgSentence)} words a sentence, varying by about ${oneDecimal(stats.sentenceSpread)}` };
  }

  /** Very short statements that land like a punch line. One can work. A pattern of them reads like a rhyme. */
  punchLines({ punches, punchRate }) {
    const base = { number: 29, name: 'Punch Lines' };
    const lines = punches.map(p => `"${p}"`).join(', ');
    const tooMany = punches.length >= 2 && punchRate > PUNCH_RATE;
    return {
      ...base, status: tooMany ? 'hard_fail' : 'pass',
      detail: punches.length ? `${lines}${tooMany ? '' : ' (few enough to be fine)'}` : 'None found',
      fix: `Work very short statements into the sentence before or after, or cut the ones that only add drama.${tooMany ? ` Look at: ${lines}` : ''}`,
    };
  }

  /** Three sentences or paragraph openings in a row on the same frame, usually explaining a set of things. */
  matchingSentences({ matching }) {
    const lines = matching?.join(' ');
    const fix = 'Several sentences or paragraphs in a row start the same way. Work them into a paragraph, and say why each one matters.';
    return { number: 35, name: 'Matching Sentences', status: matching ? 'hard_fail' : 'pass', detail: matching ? `"${lines}"` : 'None found', fix: matching ? `${fix} Look at: "${lines}"` : fix };
  }

  stockPhrases(text) {
    const everyday = new Set(this.baseline.everydayPhrases);
    const found = phrasesIn(text).filter(p => !everyday.has(p));
    return {
      number: 17, name: 'Stock Phrases', status: found.length ? 'hard_fail' : 'pass',
      detail: found.length ? `Found: ${found.join(', ')}` : 'None found',
      fix: found.length ? `Say it in your own words: ${found.join(', ')}` : 'Replace stock phrases with what you mean.',
    };
  }

  overusedPhrases(text) {
    const everyday = new Set(this.baseline.everydayPhrases);
    const found = phrasesIn(text).filter(p => everyday.has(p));
    return {
      number: 6, name: 'Overused Words', status: found.length >= 3 ? 'soft_fail' : 'pass',
      detail: found.length ? `Found: ${found.join(', ')}. Writers do use these, so one or two are fine.` : 'None found',
      fix: found.length ? `Keep the ones you need and swap the rest: ${found.join(', ')}` : 'Swap overused words for plain ones.',
    };
  }

  chatbotLeftovers(text) {
    const patterns = [/\bas an ai\b/i, /\bI want to be transparent\b/i, /\bhere are \d+ (ways|tips|steps)\b/i, /\blet's break (this|it) down\b/i, /\b(I hope this helps|let me know if you'd like)\b/i, /^(certainly|sure|absolutely)[!,]/i];
    const hits = patterns.filter(p => p.test(prose(text).trim())).length;
    return {
      number: 11, name: 'Chatbot Leftovers', status: hits === 0 ? 'pass' : hits === 1 ? 'soft_fail' : 'hard_fail',
      detail: hits ? `${hits} found` : 'None found',
      fix: 'Remove lines that sound like a chatbot talking to you.',
    };
  }

  hiddenCharacters(text) {
    const hidden = /[\u200B\u200C\u2060-\u2064\u00AD]/.test(text) || text.indexOf('\uFEFF') > 0;
    return {
      number: 20, name: 'Hidden Characters', status: hidden ? 'hard_fail' : 'pass',
      detail: hidden ? 'Invisible characters found' : 'None found',
      fix: 'Paste as plain text to remove invisible characters.',
    };
  }

  stiffWords(text) {
    const stiff = /\b(perchance|henceforth|albeit|notwithstanding|thusly)\b/i.test(text);
    return { number: 24, name: 'Thesaurus Words', status: stiff ? 'soft_fail' : 'pass', detail: stiff ? 'Stiff thesaurus words found' : 'No stiff thesaurus words', fix: 'Swap stiff thesaurus words (albeit, henceforth) for plain ones.' };
  }

  fieldTerms(text) {
    const base = { number: 25, name: 'Your Field\'s Terms' };
    const terms = (this.config.qa?.domain_terms ?? []).filter(Boolean);
    if (terms.length === 0) {
      return { ...base, status: 'info', detail: 'Not measured. List your field\'s terms under qa.domain_terms in your config to turn this on.', fix: 'Add qa.domain_terms to your config.' };
    }
    const lower = text.toLowerCase();
    const found = terms.filter(t => lower.includes(String(t).toLowerCase()));
    return { ...base, status: found.length ? 'pass' : 'soft_fail', detail: found.length ? `Found: ${found.slice(0, 5).join(', ')}` : 'None of your field\'s terms found', fix: 'Use the specific terms people in your field actually use.' };
  }

  enoughText(stats) {
    return stats
      ? { number: 28, name: 'Enough Text to Judge', status: 'info', detail: `${whole(stats.words)} words of prose measured`, fix: '' }
      : { number: 28, name: 'Enough Text to Judge', status: 'info', detail: `Under ${MIN_WORDS} words of prose, so the comparisons with published writing were skipped`, fix: '' };
  }

  whitespace(text) {
    const odd = /\t{2,}|\S {3,}\S/.test(text.replace(/```[\s\S]*?```/g, ''));
    return { number: 33, name: 'Clean Spacing', status: odd ? 'soft_fail' : 'pass', detail: odd ? 'Unusual spacing found' : 'Clean spacing', fix: 'Remove extra spaces and tabs.' };
  }
}

export { QARunner as QAAgent };

/**
 * Craft statistics: numbers about a draft that can be compared with published writing.
 *
 * The normal range for each number lives in config/craft-baseline.json. It was
 * measured on books, magazines and news articles (see docs/wiki/11-craft-library.md),
 * so a check only fires when a draft does something published writers rarely do.
 *
 * Every number is averaged over windows of about 600 words, so a long article
 * and a short one can be judged by the same range.
 */

import { PHRASE_BLACKLIST } from './phrase-blacklist.js';

export const MIN_WORDS = 250;
const WINDOW = 600;

const wordsOf = s => s.match(/[A-Za-z0-9$%][A-Za-z0-9$%'.,]*/g) || [];
const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
const sd = a => { const m = mean(a); return Math.sqrt(mean(a.map(v => (v - m) ** 2))); };
const count = (s, re) => (s.match(re) || []).length;

// A list item written as a full sentence is read like any other sentence.
// Short labels and fragments aren't. Each one becomes its own paragraph.
const LIST_ITEM = /^\s*(?:[-*+]|\d+[.)])\s+(.*)$/gm;
const keepSentences = (_, item) => (/[.!?]["')]*\s*$/.test(item) && wordsOf(item).length >= 8 ? `\n${item}\n` : '');

/** Remove code, tables, headings, list labels and link addresses. What's left is prose. */
export function prose(text) {
  return text
    .replace(/^---\n[\s\S]*?\n---\n/, '')
    .replace(/```[\s\S]*?```/g, '')
    .replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(LIST_ITEM, keepSentences)
    .replace(/^\s*(#{1,6} |>|\|).*$/gm, '')
    .replace(/[*_`]/g, '');
}

export function sentencesOf(paragraph) {
  return paragraph
    .replace(/\b(Mr|Mrs|Ms|Dr|St|Prof|Gen|Col|Jr|Sr|No|vs|etc|U\.S|U\.K|a\.m|p\.m|[A-Z])\.(?=\s)/g, '$1')
    .split(/(?<=[.!?]["')]*)\s+(?=["'(]*[A-Z0-9$])/)
    .filter(s => wordsOf(s).length > 0);
}

function longestRun(items, same) {
  let best = 1, run = 1;
  for (let i = 1; i < items.length; i++) {
    run = same(items[i - 1], items[i]) ? run + 1 : 1;
    best = Math.max(best, run);
  }
  return best;
}

function measureWindow(paragraphs) {
  const text = paragraphs.join('\n');
  const sentences = paragraphs.flatMap(sentencesOf);
  const words = wordsOf(text);
  const lower = words.map(w => w.toLowerCase().replace(/[.,]+$/, ''));
  const lengths = sentences.map(s => wordsOf(s).length);
  const per1000 = n => (n / words.length) * 1000;
  const short = lengths.map(l => l <= 6);

  const variety = [];
  for (let i = 0; i + 100 <= lower.length; i += 50) variety.push(new Set(lower.slice(i, i + 100)).size / 100);

  let quickAnswers = 0;
  sentences.forEach((s, i) => { if (/\?["')]*$/.test(s.trim()) && lengths[i + 1] <= 5) quickAnswers++; });

  // Things a reader could look up: figures, and names in the middle of a sentence.
  const names = sentences.flatMap(s => wordsOf(s).slice(1)).filter(w => /^[A-Z][a-z]/.test(w)).length;
  const figures = words.filter(w => /\d/.test(w)).length;

  const parLengths = paragraphs.map(p => wordsOf(p).length);
  return {
    avgSentence: mean(lengths),
    sentenceSpread: sd(lengths),
    paragraphSpread: paragraphs.length >= 4 ? sd(parLengths) / mean(parLengths) : null,
    sameOpeningRun: longestRun(sentences, (a, b) => wordsOf(a)[0].toLowerCase() === wordsOf(b)[0].toLowerCase()),
    sameLengthRun: longestRun(lengths, (a, b) => Math.abs(a - b) <= 2),
    shortRun: short.includes(true) ? longestRun(short, (a, b) => a && b) : 0,
    wordVariety: variety.length ? mean(variety) : null,
    longWords: lower.filter(w => w.length >= 10).length / words.length,
    triples: per1000(count(text, /\b[\w'-]+, [\w'-]+,? (and|or) [\w'-]+/g)),
    dashes: per1000(count(text, /\u2014|\s\u2013\s|--/g)),
    mirrored: per1000(count(text, /\b(?:isn't|aren't|wasn't|not|never|don't|doesn't)\b[^.?!;:\n]{1,70}[.;:,\u2014]\s*(?:it's|it is|they're|this is|that's|you're|we're)\b/gi)),
    quickAnswers: per1000(quickAnswers),
    details: ((names + figures) / words.length) * 100,
  };
}

/**
 * @param {string} text
 * @returns {Object|null} numbers for the draft, or null when there's too little prose to judge
 */
export function craftStats(text) {
  const paragraphs = prose(text).split(/\n\s*\n|\n(?=[A-Z"'])/).map(p => p.replace(/\s+/g, ' ').trim()).filter(p => wordsOf(p).length > 0);
  const total = paragraphs.reduce((n, p) => n + wordsOf(p).length, 0);
  if (total < MIN_WORDS) return null;

  const windows = [];
  let current = [], size = 0;
  for (const p of paragraphs) {
    current.push(p);
    size += wordsOf(p).length;
    if (size >= WINDOW) { windows.push(current); current = []; size = 0; }
  }
  if (size >= MIN_WORDS || windows.length === 0) windows.push(current);

  const measured = windows.map(measureWindow);
  const out = { words: total };
  for (const key of Object.keys(measured[0])) {
    const values = measured.map(m => m[key]).filter(v => v !== null);
    out[key] = values.length ? mean(values) : null;
  }
  return out;
}

/** Listed phrases that appear as whole words, so "foster" doesn't match "Fosters". */
export function phrasesIn(text, phrases = PHRASE_BLACKLIST) {
  const clean = prose(text).toLowerCase();
  return phrases.filter(p => new RegExp(`(^|[^a-z])${p.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![a-z])`).test(clean));
}

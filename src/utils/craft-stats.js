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
    .replace(/^\s*(\*\*|__)[^*_\n]{1,80}\1:?\s*$/gm, '') // a bold line on its own is a heading
    .replace(/^(\s*(?:[-*+]|\d+[.)])?\s*)\*\*[^*\n]{1,60}[.:]\*\*:?\s+/gm, '$1') // so is a bold label that starts a line
    .replace(LIST_ITEM, keepSentences)
    .replace(/^\s*(#{1,6} |>|\|).*$/gm, '')
    .replace(/[*_`]/g, '');
}

export function sentencesOf(paragraph) {
  return paragraph
    .replace(/\b(Mr|Mrs|Ms|Dr|St|Prof|Gen|Col|Jr|Sr|vs|etc|No(?=\. \d)|(?:Jan|Feb|Aug|Sept?|Oct|Nov|Dec)(?=\. \d)|U\.S|U\.K|a\.m|p\.m|[A-Z])\.(?=\s)/g, '$1')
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

// Words that tie one thought to another. A sentence without any of them stands alone.
const LINK = /\b(because|so|but|which|who|whose|when|while|since|although|though|if|unless|until|after|before|where|whether|as|than|that)\b/i;
const PASSAGE = { sentences: 6, avgWords: 9, alone: 4 };
const MATCHING = { sentences: 3, maxWords: 20 };
const LABEL = /^(a|an|the|these|those|one|each|your|my|some)$/i;
const VERB = /^(is|are|was|were|has|have|gets?|takes?|helps?|means?|shows?|gives?|makes?|does|doesn't|isn't|can|will)$/i;

/** The writer's own sentences in order. A null marks something that isn't one (a quote, a greeting, a title), which breaks a run. */
function ownSentences(text) {
  const out = [];
  for (const block of prose(text).split(/\n\s*\n|\n(?=[A-Z"'])/)) {
    // A quoted word or two ("the default") isn't speech.
    const p = block.replace(/\s+/g, ' ').trim().replace(/"([^".,!?]{1,40})"/g, (m, inner) => (inner.split(' ').length <= 3 ? inner : m));
    if (/^\[[^\]]*\]$/.test(p)) continue;
    // A greeting ("Hi Sam,"), a sign-off or a title on its own line isn't a sentence.
    if (!/[.!?:;]/.test(p.slice(-3)) && wordsOf(p).length <= 12) { out.push(null); continue; }
    const speech = count(p, /"/g) > 1;
    for (const [i, s] of sentencesOf(p).entries()) {
      if (speech || s.includes('"')) { out.push(null); continue; }
      const words = wordsOf(s);
      const verb = words.slice(1, 6).find(w => VERB.test(w));
      out.push({ s, words: words.length, opens: i === 0, alone: !LINK.test(s), frame: verb && LABEL.test(words[0]) ? verb.toLowerCase() : null });
    }
  }
  return out;
}

function firstRun(items, size, test) {
  for (let i = 0; i + size <= items.length; i++) {
    const run = items.slice(i, i + size);
    if (run.every(Boolean) && test(run)) return run.map(x => x.s);
  }
  return null;
}

const sameFrame = run => run.every(x => x.frame && x.frame === run[0].frame && x.words <= MATCHING.maxWords);

/**
 * Lines a reader would hear as the same beat. Averages hide these, because one
 * bad stretch disappears in a long piece, so this looks at a passage at a time
 * and returns the actual sentences. It works on short posts too.
 *
 * - choppy: six sentences in a row that average under 9 words, at least four of
 *   them standing alone. Null when there isn't one.
 * - matching: three sentences in a row, or three paragraph openings in a row, built
 *   the same way ("An X is... A Y is... A Z is...").
 * - punches: statements of four words or fewer, like "It's a lot better."
 *
 * Quoted speech is left out, because people do talk that way.
 */
export function beats(text) {
  const items = ownSentences(text);
  const own = items.filter(Boolean);
  const total = own.reduce((n, x) => n + x.words, 0);
  const punches = own.filter(x => x.words <= 4 && !/\?["')]*$/.test(x.s)).map(x => x.s);
  return {
    choppy: firstRun(items, PASSAGE.sentences, run => mean(run.map(x => x.words)) < PASSAGE.avgWords && run.filter(x => x.alone).length >= PASSAGE.alone),
    matching: firstRun(items, MATCHING.sentences, sameFrame) ?? firstRun(items.filter(x => !x || x.opens), MATCHING.sentences, sameFrame),
    punches,
    punchRate: total ? (punches.length / total) * 1000 : 0,
  };
}

/** Listed phrases that appear as whole words, so "foster" doesn't match "Fosters". */
export function phrasesIn(text, phrases = PHRASE_BLACKLIST) {
  const clean = prose(text).toLowerCase();
  return phrases.filter(p => new RegExp(`(^|[^a-z])${p.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![a-z])`).test(clean));
}

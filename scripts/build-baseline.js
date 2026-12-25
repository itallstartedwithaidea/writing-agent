// Measures published writing and saves the normal ranges to config/craft-baseline.json.
// Run: node scripts/build-baseline.js samples.json
// samples.json is an array of { text, group, half }. group is "books" or "news".
// Half the samples set the ranges ("fit"); the other half ("test") reports how often good writing fails.
import fs from 'node:fs';
import { craftStats, phrasesIn } from '../src/utils/craft-stats.js';
import { QARunner } from '../src/checks/index.js';

const samples = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const OUT = new URL('../config/craft-baseline.json', import.meta.url);
const at = (list, p) => { const s = [...list].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; };
// Sentence length and dashes changed a lot since the older books, so their upper limits come from news only.
const RANGES = {
  avgSentence: { low: ['books', 'news'], high: ['news'] },
  sentenceSpread: { low: ['books', 'news'] },
  paragraphSpread: { low: ['books', 'news'] },
  sameOpeningRun: { high: ['books', 'news'] },
  sameLengthRun: { high: ['books', 'news'] },
  shortRun: { high: ['books', 'news'] },
  wordVariety: { low: ['books', 'news'] },
  longWords: { high: ['books', 'news'] },
  triples: { high: ['books', 'news'] },
  dashes: { high: ['news'] },
  mirrored: { high: ['books', 'news'] },
  quickAnswers: { high: ['books', 'news'] },
  details: { low: ['books', 'news'] },
};

const fit = { books: [], news: [] };
const phraseCount = {};
let phraseWorks = 0;
for (const s of samples.filter(s => s.half === 'fit')) {
  const stats = craftStats(s.text);
  if (stats) fit[s.group].push(stats);
  phraseWorks++;
  for (const p of phrasesIn(s.text)) phraseCount[p] = (phraseCount[p] || 0) + 1;
}
const values = (g, k) => fit[g].map(m => m[k]).filter(v => v !== null);
const round = n => Math.round(n * 100) / 100;
const ranges = {};
for (const [key, side] of Object.entries(RANGES)) {
  ranges[key] = { typical: { books: round(at(values('books', key), 0.5)), news: round(at(values('news', key), 0.5)) } };
  if (side.low) ranges[key].low = round(Math.min(...side.low.map(g => at(values(g, key), 0.025))));
  if (side.high) ranges[key].high = round(Math.max(...side.high.map(g => at(values(g, key), 0.975))));
}
// A listed phrase that turns up in more than 1 in 1,000 published pieces is a word people use, not a giveaway.
const everydayPhrases = Object.keys(phraseCount).filter(p => phraseCount[p] / phraseWorks > 0.001).sort();

const baseline = { measuredOn: { books: fit.books.length, news: fit.news.length }, ranges, everydayPhrases };
fs.writeFileSync(OUT, JSON.stringify(baseline, null, 2) + '\n');

const qa = new QARunner({ qa: {} }, baseline);
const tally = {};
for (const s of samples.filter(s => s.half !== 'fit')) {
  const r = await qa.runAll(s.text);
  const g = (tally[s.group] ??= { n: 0, passed: 0, fails: {} });
  g.n++;
  if (r.passed) g.passed++;
  for (const f of r.failures) g.fails[f.name] = (g.fails[f.name] || 0) + 1;
}
for (const [g, t] of Object.entries(tally)) {
  console.log(`${g}: ${t.passed}/${t.n} pass (${((100 * t.passed) / t.n).toFixed(1)}%)`);
  for (const [name, n] of Object.entries(t.fails).sort((a, b) => b[1] - a[1])) console.log(`   ${((100 * n) / t.n).toFixed(1).padStart(5)}%  ${name}`);
}

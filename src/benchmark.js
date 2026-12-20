/**
 * Benchmark: scores files with the QA system. Used by `ghost benchmark`
 * and scripts/benchmark.js.
 */

import fs from 'fs';
import path from 'path';
import { TextAnalyzer } from './utils/text-analysis.js';
import { QARunner } from './checks/index.js';
import { findBlacklistedPhrases } from './utils/phrase-blacklist.js';
import { loadConfig } from './utils/config.js';

/** Text files for --file or --dir. */
export function benchmarkTargets({ file, dir }) {
  if (file) return [file];
  if (!dir) return [];
  return fs.readdirSync(dir)
    .filter(f => f.endsWith('.md') || f.endsWith('.txt'))
    .sort()
    .map(f => path.join(dir, f));
}

export async function benchmarkFile(filepath) {
  const text = fs.readFileSync(filepath, 'utf8');
  const analyzer = new TextAnalyzer();
  const stats = analyzer.analyze(text);
  const config = loadConfig();
  const qa = new QARunner(config);
  const result = await qa.runAll(text);
  const blacklisted = findBlacklistedPhrases(text);

  console.log(`\n📄 ${path.basename(filepath)}`);
  console.log(`   Words: ${stats.wordCount} | Sentences: ${stats.sentenceCount}`);
  console.log(`   Avg sentence length: ${stats.avgSentenceLength.toFixed(1)} | StdDev: ${stats.sentenceLengthStdev.toFixed(1)}`);
  console.log(`   Type-Token Ratio: ${stats.typeTokenRatio.toFixed(3)} | Hapax: ${(stats.hapaxRatio * 100).toFixed(1)}%`);
  console.log(`   Uncommon words: ${(stats.uncommonWordRatio * 100).toFixed(1)}%`);
  console.log(`   Conjunction starters: ${(stats.conjunctionStarterRatio * 100).toFixed(0)}%`);
  console.log(`   Questions: ${stats.questionCount} | Exclamations: ${stats.exclamationCount}`);
  console.log(`   Blacklisted phrases: ${blacklisted.length}${blacklisted.length > 0 ? ' — ' + blacklisted.join(', ') : ''}`);
  console.log(`   QA Score: ${result.score}/${result.measured} (${result.passed ? '✅ PASS' : '❌ FAIL'})`);
  console.log(`   Hard fails: ${result.hardFails} | Soft fails: ${result.softFails}`);
  
  if (result.failures.length > 0) {
    console.log(`   Failures:`);
    result.failures.forEach(f => {
      console.log(`     ${f.status === 'hard_fail' ? '🔴' : '🟡'} #${f.number}: ${f.name}`);
    });
  }

  return result;
}

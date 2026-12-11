#!/usr/bin/env node

/**
 * Writing Agent Benchmark Script
 *
 * Usage:
 *   node scripts/benchmark.js --file article.md
 *   node scripts/benchmark.js --dir ./content/
 */

import { parseArgs } from 'node:util';
import { benchmarkFile, benchmarkTargets } from '../src/benchmark.js';

const { values } = parseArgs({ options: { file: { type: 'string' }, dir: { type: 'string' } } });
const targets = benchmarkTargets(values);

if (targets.length === 0) {
  console.log('Usage: node scripts/benchmark.js --file <path> | --dir <path>');
  process.exit(1);
}
for (const target of targets) await benchmarkFile(target);

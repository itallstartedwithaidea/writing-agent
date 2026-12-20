import { describe, it } from 'node:test';
import assert from 'node:assert';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { QARunner } from '../src/checks/index.js';

const CLI = fileURLToPath(new URL('../src/cli.js', import.meta.url));
const AI_TEXT = "In today's fast-paced landscape, it is important to note that we must delve into synergy.";

describe('QARunner scoring', () => {
  it('scores only measured checks and marks reminders as info', async () => {
    const r = await new QARunner({ qa: {} }).runAll(AI_TEXT);
    const info = r.checks.filter(c => c.status === 'info').length;
    assert.strictEqual(r.checks.length, 40);
    assert.strictEqual(r.measured, 40 - info);
    assert.ok(r.score <= r.measured);
    assert.ok(r.failures.every(f => f.status !== 'info' && f.status !== 'pass'));
  });

  it('never reports a check name about evading detectors', async () => {
    const r = await new QARunner({ qa: {} }).runAll(AI_TEXT);
    for (const c of r.checks) assert.doesNotMatch(c.name, /evasion|exploit|resistance|stripping/i);
  });

  it('uses configured domain terms for check 25', async () => {
    const off = await new QARunner({ qa: {} }).runAll('We cut ROAS waste.');
    assert.strictEqual(off.checks[24].status, 'info');
    const on = await new QARunner({ qa: { domain_terms: ['ROAS'] } }).runAll('We cut ROAS waste.');
    assert.strictEqual(on.checks[24].status, 'pass');
  });
});

describe('ghost check CLI', () => {
  it('reads stdin and prints JSON', () => {
    const out = execFileSync('node', [CLI, 'check', '--report', 'json'], { input: AI_TEXT });
    const r = JSON.parse(out);
    assert.strictEqual(r.source, 'stdin');
    assert.strictEqual(r.passed, false);
  });

  it('exits 1 with --strict when text fails', () => {
    const res = spawnSync('node', [CLI, 'check', '--quiet', '--strict', '-'], { input: AI_TEXT });
    assert.strictEqual(res.status, 1);
    assert.match(res.stdout.toString(), /FAIL stdin/);
  });

  it('exits 0 without --strict', () => {
    const res = spawnSync('node', [CLI, 'check', '--quiet', '-'], { input: AI_TEXT });
    assert.strictEqual(res.status, 0);
  });
});

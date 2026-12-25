// Writes docs/wiki/03-the-40-checks-explained.md from the checks in src/checks/index.js.
// Run: node scripts/checks-doc.js
import fs from 'node:fs';
import { QARunner } from '../src/checks/index.js';

const sample = fs.readFileSync(new URL('../tests/fixtures/douglass.txt', import.meta.url), 'utf8');
const { checks } = await new QARunner({ qa: {} }).runAll(sample);
const rows = checks.map(c => `| ${c.number} | ${c.name} | ${c.status === 'info' ? 'Reminder' : 'Measured'} | ${(c.number === 28 ? 'Whether there are 250 words of prose, enough to judge rhythm.' : c.fix || c.detail || '').replace(/:\s*$/, '.').replace(/\|/g, '\\|')} |`);
const measured = checks.filter(c => c.status !== 'info').length;

const doc = `# 03 — The 40 Checks Explained

This page is generated from the code by \`node scripts/checks-doc.js\`, so it always matches what the checks do.

## Scoring

- **PASS**: the check is satisfied.
- **SOFT FAIL**: a minor issue. A draft can ship with up to 3 (set \`qa.soft_fail_threshold\`).
- **HARD FAIL**: fix before shipping (set \`qa.hard_fail_threshold\`).
- **REMINDER** (\`i\`): something no script can check honestly from the text, like a plagiarism scan or disclosing AI help. Reminders never count toward the score.

With the default config, ${measured} of the 40 checks are measured (#25 also counts once you set \`qa.domain_terms\`). The score is the number of measured checks that pass. Text under 250 words is scored on fewer checks, because it's too short to judge rhythm.

## What the checks are, and are not

The checks look for habits readers notice in rushed or generated drafts: choppy sentences, stock phrases, the same opening again and again, runs of threes. The ranges come from published books and news articles ([11 — The Craft Library](11-craft-library.md)). They are text statistics, not a detector, and they can't tell you what any detector will say. Detectors also misread writing by non-native English speakers (Liang et al., 2023), so don't treat any score as proof of who wrote something.

## All 40 checks

| # | Check | Kind | What it looks at |
|---|-------|------|------------------|
${rows.join('\n')}

## Check #25: your field's terms

List the terms people in your field actually use under \`qa.domain_terms\` in your config. If the list is empty, #25 is a reminder and isn't scored.
`;
fs.writeFileSync(new URL('../docs/wiki/03-the-40-checks-explained.md', import.meta.url), doc);
console.log(`Wrote 40 checks (${measured} measured)`);

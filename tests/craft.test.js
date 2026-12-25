import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { craftStats, phrasesIn, prose, MIN_WORDS } from '../src/utils/craft-stats.js';
import { craftNotesFor, loadCraftNotes } from '../src/utils/craft-notes.js';
import { ProfileAgent } from '../src/agents/profile-agent.js';
import { WriterAgent } from '../src/agents/writer-agent.js';
import { CONTENT_TYPES } from '../src/templates/content-types.js';
import { QARunner } from '../src/checks/index.js';

const choppy = Array(12).fill('We check the search terms first. We look at the budget next. Then we fix the landing page. We call the lead back today.').join('\n\n');
// Frederick Douglass, Narrative of the Life of Frederick Douglass (1845), public domain.
const published = fs.readFileSync(new URL('./fixtures/douglass.txt', import.meta.url), 'utf8');

describe('craft statistics', () => {
  it('skips drafts that are too short to judge', () => {
    assert.equal(craftStats('One short line.'), null);
  });

  it('leaves out code, headings, lists and link addresses', () => {
    const text = prose('# Title\n\nSee [the page](https://example.com/a-b).\n\n- item\n\n```\ncode here\n```');
    assert.match(text, /See the page\./);
    assert.doesNotMatch(text, /Title|example|item|code/);
  });

  it('reads numbered steps that are full sentences', () => {
    const text = prose('1. Open the report and look at what each call turned into.\n2. Name.\n\n- short label');
    assert.match(text, /Open the report/);
    assert.doesNotMatch(text, /Name|short label|1\./);
  });

  it('matches phrases as whole words', () => {
    assert.deepEqual(phrasesIn('Fosters is a beer.'), []);
    assert.deepEqual(phrasesIn('We foster trust.'), ['foster']);
  });
});

describe('checks against published writing', () => {
  it('fails choppy text and passes Frederick Douglass', async () => {
    const qa = new QARunner({ qa: {} });
    const bad = await qa.runAll(choppy);
    assert.equal(bad.checks.find(c => c.name === 'Choppy Rhythm').status, 'hard_fail');
    const good = await qa.runAll(published);
    assert.ok(craftStats(published).words >= MIN_WORDS);
    assert.equal(good.passed, true, JSON.stringify(good.failures));
  });

  it('never asks for made-up experience', async () => {
    const r = await new QARunner({ qa: {} }).runAll(choppy);
    for (const c of r.checks) assert.doesNotMatch(c.fix, /add (a )?personal anecdote|exclamat|fragments/i);
  });
});

describe('craft notes and the prompt', () => {
  it('gives every note a move, a short example and a source', () => {
    for (const n of loadCraftNotes()) {
      assert.ok(n.move && n.author && n.work && n.for.length, n.id);
      assert.ok(n.example.split(' ').length <= 45, `${n.id} example is too long`);
      assert.match(n.source, /^https:\/\/www\.gutenberg\.org\/ebooks\/\d+$/);
      for (const t of n.for) assert.ok(t === 'all' || CONTENT_TYPES[t], `${n.id}: ${t}`);
    }
  });

  it('has notes for every content type', () => {
    for (const type of Object.keys(CONTENT_TYPES)) assert.equal(craftNotesFor(type).length, 5, type);
  });

  it('puts honesty first and drops the old tricks', async () => {
    const { systemPrompt } = await new ProfileAgent({}).execute({ type: 'blog', topic: 't', voice: 'john-williams' });
    assert.match(systemPrompt, /Never make one up/);
    assert.doesNotMatch(systemPrompt, /indistinguishable|anti-detection|inconsistently|anecdote/i);
  });

  it('tells the writer when it has no facts to use', () => {
    const profile = { contentType: { name: 'Blog Post' }, topic: 't', targetLength: 100 };
    assert.match(new WriterAgent({}).buildUserPrompt(profile), /No context was given/);
    assert.match(new WriterAgent({}).buildUserPrompt({ ...profile, context: 'c' }), /has to come from the context/);
  });
});

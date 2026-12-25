import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { beats, craftStats, phrasesIn, prose, sentencesOf, MIN_WORDS } from '../src/utils/craft-stats.js';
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

  const STEPS = '1. Open your terminal and paste in the first line.\n2. Save your own writing as a text file.\n3. An X is something you should fix first.\n4. A squiggle is something to look at twice.\n5. An i is a reminder for you to check.\n6. Read the whole thing out loud one time.';
  const LONG = 'When somebody asks for an estimate on a Friday afternoon, they are usually going to hire whoever calls them back first, which is why I would look at the call log before the ad report. ';

  it('finds a choppy passage inside a longer piece and shows it', async () => {
    const r = await new QARunner({ qa: {} }).runAll(LONG.repeat(12) + '\n\n' + STEPS);
    const check = r.checks.find(c => c.number === 5);
    assert.equal(check.status, 'hard_fail');
    assert.match(check.fix, /A squiggle is/);
    assert.equal(r.checks.find(c => c.number === 35).status, 'hard_fail');
  });

  it('notices paragraphs that all open the same way, and skips bold headings', () => {
    assert.deepEqual(beats(`- **Craft notes.** ${LONG}\n- **Honest scoring.** ${LONG}`).punches, []);
    const text = ['**Read it**', `An X means you should fix it first. ${LONG}`, `A squiggle means it is up to you. ${LONG}`, `An i means the tool can't check it. ${LONG}`].join('\n\n');
    assert.equal(beats(text).matching.length, 3);
    assert.deepEqual(beats(text).punches, []);
  });

  it('flags punch lines in a short post, and leaves quoted speech alone', async () => {
    const run = async t => (await new QARunner({ qa: {} }).runAll(t)).checks.find(c => c.number === 29);
    const bad = await run(`He doesn't exist. ${LONG}It's a lot better.`);
    assert.equal(bad.status, 'hard_fail');
    assert.match(bad.detail, /It's a lot better/);
    assert.equal((await run(`${LONG}\n\n"He left. I stayed. That was it," she said.`)).status, 'pass');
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

  it('leaves greetings, sign-offs and dates out of the punch-line count', () => {
    const letter = 'Hi Sam,\n\nWe looked at the last ninety days of orders because the totals in your store and the totals in Google Ads were not matching up the way they should have been.\n\nThank you,\n\nJohn';
    assert.deepEqual(beats(letter).punches, []);
    assert.deepEqual(beats(letter.replace('John', 'It worked.')).punches, ['It worked.']);
    assert.equal(sentencesOf('Sales end on Jan. 5 for everyone who ordered. Ask for No. 7 at the desk.').length, 2);
    assert.equal(sentencesOf('Did it work? No. Nobody called.').length, 3);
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

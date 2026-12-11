import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { WriterAgent } from '../src/agents/writer-agent.js';
import { toDocxBuffer } from '../src/utils/docx-export.js';

function agentWith(reply, llm = {}) {
  const agent = new WriterAgent({ llm });
  const requests = [];
  agent._client = { messages: { create: async request => { requests.push(request); return reply; } } };
  return { agent, requests };
}

const failure = { number: 13, name: 'Phrase blacklist', fix: 'Remove the phrase' };
const ok = { stop_reason: 'end_turn', content: [{ type: 'thinking', thinking: '' }, { type: 'text', text: ' Done. ' }] };

describe('WriterAgent', () => {
  it('needs no API key until it calls the model', () => {
    assert.doesNotThrow(() => new WriterAgent({}));
  });

  it('returns the text and leaves temperature out by default', async () => {
    const { agent, requests } = agentWith(ok);
    const result = await agent.revise({ text: 'Draft', metadata: {} }, [failure]);
    assert.equal(result.text, 'Done.');
    assert.equal('temperature' in requests[0], false);
    assert.match(requests[0].messages[0].content, /FIX CHECK #13/);
  });

  it('sends temperature when the config sets it', async () => {
    const { agent, requests } = agentWith(ok, { temperature: 0.5 });
    await agent.complete({ system: 's', prompt: 'p' });
    assert.equal(requests[0].temperature, 0.5);
  });

  it('reports refusals and cut-off replies', async () => {
    const refused = agentWith({ stop_reason: 'refusal', content: [] });
    await assert.rejects(refused.agent.complete({ system: 's', prompt: 'p' }), /declined/);
    const cut = agentWith({ stop_reason: 'max_tokens', content: [{ type: 'text', text: 'Half' }] });
    await assert.rejects(cut.agent.complete({ system: 's', prompt: 'p' }), /cut off/);
  });
});

describe('Word export', () => {
  it('writes a real .docx file', async () => {
    const buffer = await toDocxBuffer('# Title\n\nSome **bold** text.\n- item');
    assert.equal(buffer.subarray(0, 2).toString(), 'PK');
  });
});

/**
 * Writer Agent (Stage 2) — "Nemo-class"
 *
 * Sends the brief to the model and returns the draft.
 * Handles revisions when the checks find something.
 */

import Anthropic from '@anthropic-ai/sdk';

const DEFAULT_MODEL = 'claude-sonnet-5-5';
const DEFAULT_MAX_TOKENS = 16000;

export class WriterAgent {
  constructor(config) {
    this.config = config;
    this._client = null;
  }

  // Created on first use, so commands that never call the model need no API key.
  get client() {
    this._client ??= this.initClient();
    return this._client;
  }

  initClient() {
    const provider = this.config.llm?.provider || 'anthropic';
    if (provider === 'anthropic') {
      return new Anthropic({ apiKey: this.config.llm?.api_key || process.env.ANTHROPIC_API_KEY });
    }
    throw new Error(`Provider "${provider}" not yet implemented. Use "anthropic".`);
  }

  /**
   * Send one request and return the reply text.
   * Current Claude models reject `temperature`, so it is sent only when the
   * config sets it (for an older model that still accepts it).
   */
  async complete({ system, prompt }) {
    const { model, max_tokens, temperature } = this.config.llm || {};
    const response = await this.client.messages.create({
      model: model || DEFAULT_MODEL,
      max_tokens: max_tokens || DEFAULT_MAX_TOKENS,
      ...(temperature == null ? {} : { temperature }),
      system,
      messages: [{ role: 'user', content: prompt }]
    });

    if (response.stop_reason === 'refusal') {
      throw new Error('The model declined this request. Reword the topic or context and try again.');
    }
    if (response.stop_reason === 'max_tokens') {
      throw new Error('The reply was cut off. Raise llm.max_tokens in config/local.yaml.');
    }

    const text = response.content
      .filter(block => block.type === 'text')
      .map(block => block.text)
      .join('\n')
      .trim();
    if (!text) throw new Error('The model returned no text.');
    return text;
  }

  /**
   * Execute Stage 2: Generate content
   * 
   * @param {Object} profile - Content profile from Stage 1
   * @returns {Object} - { text, metadata }
   */
  async execute(profile) {
    const text = await this.complete({
      system: profile.systemPrompt,
      prompt: this.buildUserPrompt(profile)
    });

    return {
      text,
      metadata: {
        model: this.config.llm?.model || DEFAULT_MODEL,
        contentType: profile.type,
        targetLength: profile.targetLength,
        generatedAt: new Date().toISOString()
      }
    };
  }

  /**
   * Revise content based on QA failures
   * 
   * @param {Object} content - Current content { text, metadata }
   * @param {Array} failures - Array of failed QA checks
   * @returns {Object} - Revised content
   */
  async revise(content, failures) {
    const revisionInstructions = failures.map(f => {
      return `- FIX CHECK #${f.number} (${f.name}): ${f.fix}`;
    }).join('\n');

    const text = await this.complete({
system: `You edit a draft that failed specific checks. Fix only those problems and leave the rest alone. Never add a fact, figure, quote, name, client or personal experience that isn't already in the draft. If a fix needs one, put a note in brackets, like [ADD: a real figure].`,
      prompt: `Here is the content to revise:\n\n---\n${content.text}\n---\n\nThese checks found a problem. Fix each one with the smallest edit that works:\n\n${revisionInstructions}\n\nOutput ONLY the revised content. No explanations.`
    });

    return {
      text,
      metadata: {
        ...content.metadata,
        revised: true,
        revisionCount: (content.metadata.revisionCount || 0) + 1,
        revisedAt: new Date().toISOString()
      }
    };
  }

  buildUserPrompt(profile) {
    let prompt = `Write a ${profile.contentType.name} about: ${profile.topic}`;
    
    if (profile.context) {
      prompt += `\n\nContext: ${profile.context}`;
    }

    prompt += `\n\nTarget length: approximately ${profile.targetLength} words.`;
    

    prompt += profile.context
      ? `\n\nEverything factual has to come from the context above. Output only the piece.`
      : `\n\nNo context was given, so you have no facts, results or stories to use. Stick to general advice and mark where a real one belongs with [ADD: ...]. Output only the piece.`;

    return prompt;
  }
}

/**
 * Profile Agent (Stage 1) — "Simba-class"
 * 
 * Responsibilities:
 *   - Classify content type and load appropriate playbook
 *   - Load voice profile (writing style, tone, vocabulary)
 *   - Identify platform constraints (char limits, formatting rules)
 *   - Build the generation brief for the Writer Agent
 * 
 * References:
 *   - Content type playbooks: docs/wiki/04-content-type-playbooks.md
 *   - Voice profiles: config/voice-profiles.yaml
 *   - Craft notes: config/craft-notes.yaml
 */

import { CONTENT_TYPES } from '../templates/content-types.js';
import { loadVoiceProfile } from '../utils/config.js';
import { craftNotesFor } from '../utils/craft-notes.js';

export class ProfileAgent {
  constructor(config) {
    this.config = config;
  }

  /**
   * Execute Stage 1: Build content profile
   * 
   * @param {Object} input - { type, topic, context, tone, voice, length }
   * @returns {Object} profile - Complete generation brief
   */
  async execute(input) {
    const contentType = this.getContentType(input.type);
    const voiceProfile = loadVoiceProfile(input.voice || this.config.content?.default_voice);

    return {
      // Content metadata
      type: input.type,
      topic: input.topic,
      context: input.context || null,
      
      // Content type rules
      contentType: contentType,
      
      // Voice profile
      voice: voiceProfile,
      
      // Tone (override or from content type)
      tone: input.tone || contentType.defaultTone,
      
      // Length
      targetLength: input.length || contentType.defaultLength,
      
      // Platform constraints
      platform: {
        maxLength: contentType.maxLength || null,
        formatting: contentType.formatting || 'markdown',
        conventions: contentType.conventions || [],
      },
      
      // System prompt for LLM
      systemPrompt: this.buildSystemPrompt(contentType, voiceProfile, input),
    };
  }

  getContentType(type) {
    const ct = CONTENT_TYPES[type];
    if (!ct) {
      throw new Error(`Unknown content type: "${type}". Available: ${Object.keys(CONTENT_TYPES).join(', ')}`);
    }
    return ct;
  }

  buildSystemPrompt(contentType, voice, input) {
    const list = items => items.map(i => `- ${i}`).join('\n');
    const { domainTerms, signaturePhrases, avoid } = voice.vocabulary;
    const notes = craftNotesFor(input.type);

    return `You are helping ${voice.name} write a ${contentType.name.toLowerCase()}. ${voice.background}

HONESTY COMES FIRST:
- Use only the facts, quotes, figures, names and experiences you were given. Never make one up, including to sound personal.
- "I'd" is an opinion and is fine. "I tested," "I saw" and "a client of mine" are claims. Use them only if the context says they happened.
- Where a real example or number would help and you don't have one, leave a note in brackets, like [ADD: a job where this happened].
- A made-up situation must sound made up ("Say you run a plumbing company"), with no figures a reader could mistake for real ones.
- Don't offer help, promise anything or commit the writer to something they didn't say.
- Keep words like "usually" and "may" when the facts need them.

HOW ${voice.name.toUpperCase()} SOUNDS:
${list(voice.toneAnchors)}
${domainTerms.length ? `- Terms they use when the topic calls for them: ${domainTerms.join(', ')}. Explain one in the same breath the first time.\n` : ''}${signaturePhrases.length ? `- Phrases they do say, at most one per piece: ${signaturePhrases.join(', ')}\n` : ''}${avoid.length ? `- Words they don't use: ${avoid.join(', ')}` : ''}

HOW TO WRITE IT:
- Write to one person. Start with their situation, then the point.
- Let each thought lead to the next with because, so, but and if. Published writers average about 22 words a sentence and vary a lot. A conversational piece can run shorter, but a page of 10-word sentences sounds like slogans.
- Put the reason first and let the point come out of it, so each sentence needs the one before it. Don't explain a set of things with matching sentences or matching paragraph openings ("An X means... A Y means..."). Talk the reader through it: which one to deal with first and why, then what that leaves.
- Don't end paragraphs on a punch line, and don't drop in tiny statements like "It works." for effect. Steps, bullets and captions get the same care as the rest.
- Let paragraph length follow the thought.
- Cut stock phrases, forced groups of three, "it's not this, it's that," questions answered in the next line, and closing summaries.
- Don't add jokes, slang, fragments, sports talk or personal stories to seem human. If the writer gave you one, use it once.

WHAT GOOD WRITERS DO (learn the move, don't copy the words or the period style; the voice above wins):
${notes.map(n => `- ${n.move}\n  ${n.author}: "${n.example}"`).join('\n')}

${input.sample ? `HOW THEY REALLY WRITE. This is ${voice.name}'s own writing. Before you draft, notice how they get from one thought to the next, how they ask questions and how they end. Write that way. It's here for the sound only, so don't reuse its facts, stories or sentences:
<sample>
${input.sample}
</sample>

` : ''}THE PIECE:
- Tone: ${input.tone || contentType.defaultTone}
- Shape: ${contentType.structurePattern}
- About ${input.length || contentType.defaultLength} words. Shorter is fine if you've said it.

${contentType.specialInstructions || ''}

Before you hand it back, read it as the person receiving it. Take out anything ${voice.name} couldn't back up.`;
  }
}

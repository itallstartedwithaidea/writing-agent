/**
 * Content Type Definitions
 * 
 * Each content type defines:
 *   - Voice and tone targets
 *   - Structure patterns
 *   - Platform constraints
 *   - Special instructions for the Writer Agent
 */

export const CONTENT_TYPES = {
  blog: {
    name: 'Blog Post',
    defaultTone: 'expert-practitioner',
    defaultLength: 1200,
    maxLength: null,
    formatting: 'markdown',
    structurePattern: 'The reader\'s situation → why it matters to them → 2 to 4 sections that work through it → stop at the last useful thing.',
    conventions: ['Headers use ##', 'No bullet lists longer than 5 items', 'Include at least one image callout'],
    specialInstructions: 'Take a position and say when it doesn\'t apply. Use the figures and examples you were given and say where they came from. Get to the reader\'s problem in the first two sentences.'
  },

  linkedin: {
    name: 'LinkedIn Post',
    defaultTone: 'thought-leader',
    defaultLength: 200,
    maxLength: 3000,
    formatting: 'linkedin',
    structurePattern: 'A first line somebody in that job would recognize → the thought, worked through in a few short connected paragraphs → stop, or leave a real question open.',
    conventions: ['Heavy line breaks (LinkedIn formatting)', 'No hashtags unless asked', 'No emojis unless asked'],
    specialInstructions: 'Never start with "I\'m excited to announce." Use the exact number if you were given one. Don\'t put every sentence on its own line. Only ask a question you\'d want answered.'
  },

  reddit: {
    name: 'Reddit Post',
    defaultTone: 'knowledgeable-peer',
    defaultLength: 400,
    maxLength: 40000,
    formatting: 'reddit-markdown',
    structurePattern: 'TL;DR (optional, at top or bottom) → Core argument (2-3 paragraphs) → Specific examples → Open question or invitation to discuss.',
    conventions: ['Reddit markdown', 'TL;DR convention', 'No self-promotion tone'],
    specialInstructions: 'Be willing to disagree and say where you could be wrong. Don\'t be preachy. If the writer sells something related, say so. Never pose as a customer or a neutral bystander.'
  },

  'reddit-comment': {
    name: 'Reddit Comment',
    defaultTone: 'casual-expert',
    defaultLength: 150,
    maxLength: 10000,
    formatting: 'reddit-markdown',
    structurePattern: 'Answer their point → add one specific thing or say where you see it differently → stop.',
    conventions: ['Respond to the specific point', 'Quote parent if disagreeing', 'No essay-length replies unless warranted'],
    specialInstructions: 'Match the register of the subreddit. Technical subreddits get technical answers. Casual subreddits get casual tone. Be concise — the best Reddit comments are tight.'
  },

  substack: {
    name: 'Substack Article',
    defaultTone: 'personal-newsletter',
    defaultLength: 1500,
    maxLength: null,
    formatting: 'markdown',
    structurePattern: 'The situation that got you thinking → work through it in connected sections → what you\'d do about it → sign off.',
    conventions: ['Newsletter voice', 'Can include "subscribe" CTA', 'Feels like a letter from a friend who happens to be an expert'],
    specialInstructions: 'This is your most personal format. Write like you\'re sending a letter to 1,000 people you respect. Mention your week, a conversation or an earlier issue only if it\'s in the context you were given.'
  },

  whitepaper: {
    name: 'White Paper',
    defaultTone: 'authoritative-expert',
    defaultLength: 3000,
    maxLength: null,
    formatting: 'markdown',
    structurePattern: 'Executive Summary → Problem Statement (with industry context) → Analysis (3-5 sections with data) → Recommendations (specific, actionable) → Methodology/Sources.',
    conventions: ['Formal but still opinionated', 'Every claim backed by data', 'Include original analysis'],
    specialInstructions: 'Back every claim with a source or data you were given, and name the source next to the claim. Say what the data can\'t tell you. Mention client work only if it was supplied and cleared for use.'
  },

  email: {
    name: 'Email',
    defaultTone: 'direct-warm',
    defaultLength: 150,
    maxLength: null,
    formatting: 'plain',
    structurePattern: 'Short greeting → The point (sentences 1-2) → Context if needed → Action item or next step → Short close.',
    conventions: ['No filler', 'Include subject line suggestion', 'Match relationship formality'],
    specialInstructions: 'Never start with "I hope this email finds you well" or "Just circling back." Use the recipient\'s name. Be specific about what you need. Sign off naturally.'
  },

  instagram: {
    name: 'Instagram Caption',
    defaultTone: 'personality-forward',
    defaultLength: 150,
    maxLength: 2200,
    formatting: 'instagram',
    structurePattern: 'First line that stands alone in the preview → the story in 2 or 3 short paragraphs → what to do next, if anything.',
    conventions: ['Line breaks', 'No emojis or hashtags unless asked'],
    specialInstructions: 'The caption should make sense without the image. Describe only what the photo or the context shows. Start with the detail somebody would ask about.'
  },

  facebook: {
    name: 'Facebook Post',
    defaultTone: 'engaging-community',
    defaultLength: 200,
    maxLength: 63206,
    formatting: 'facebook',
    structurePattern: 'What happened → why it matters to people nearby → a real question, if you have one.',
    conventions: ['Tag people/pages', 'Shareable format', 'No hashtag overload (2-3 max)'],
    specialInstructions: 'Write it the way you\'d tell a neighbor. Share something personal only if it was in the context.'
  },

  twitter: {
    name: 'X/Twitter Post',
    defaultTone: 'punchy-opinionated',
    defaultLength: 50,
    maxLength: 280,
    formatting: 'twitter',
    structurePattern: 'Single punchy statement, hot take, or thread starter. Every word earns its place.',
    conventions: ['280 character limit', 'Thread format for longer thoughts', 'Quote tweet conventions'],
    specialInstructions: 'One thought, in the plainest words you have. In a thread, the first post must stand alone.'
  },

  website: {
    name: 'Website Copy',
    defaultTone: 'conversion-focused',
    defaultLength: 500,
    maxLength: null,
    formatting: 'html',
    structurePattern: 'Headline → Subheadline (benefit) → Problem → Solution → Proof points → CTA. Scannable, benefit-led.',
    conventions: ['Scannable headers', 'Short paragraphs', 'Benefit-led copy'],
    specialInstructions: 'Every section answers "what\'s in it for the reader." Use only proof you were given, and never invent a review, offer or price. CTAs are clear and action-oriented. Don\'t sound like a template.'
  },

  reply: {
    name: 'Reply / Response',
    defaultTone: 'context-matched',
    defaultLength: 100,
    maxLength: null,
    formatting: 'plain',
    structurePattern: 'Acknowledge their point → Add specific value → Concise close.',
    conventions: ['Match the tone of what you\'re replying to', 'Be concise', 'Add value, don\'t just agree'],
    specialInstructions: 'Read the room. Match formality to the original message. Answer what they asked first. If they only need a yes, say yes.'
  }
};

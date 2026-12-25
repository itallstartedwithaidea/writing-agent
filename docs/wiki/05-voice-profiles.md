# 05 — Voice Profiles

A voice profile tells the agent how you think and talk. It wins over every craft note, so it's worth an hour of your time.

## Profile Structure

```yaml
profile-name:
  name: "Display Name"
  background: "What you do and for how long. Only facts you'd put in public."
  tone_anchors:
    - "How you usually start"
    - "How you give advice"
    - "What you do when you disagree or aren't sure"
  vocabulary:
    domain_terms: ["words people in your field use"]
    signature_phrases: []
    avoid: ["words you'd never use"]
```

## Writing a good one

1. Collect five to ten things you wrote yourself, without AI. Emails and comments are often better than articles.
2. Write down what you do, not adjectives. "Asks what happened after the call" helps. "Direct and engaging" doesn't.
3. Leave `signature_phrases` empty unless it's something you really say. A model will repeat it in every draft.
4. List words you'd never use.
5. Keep private details out of any profile you publish.
6. Read a draft out loud and change the profile wherever it doesn't sound like you.

## Built-In Profiles

- **john-williams**: the default. Starts with the reader's situation, explains why, gives the other side its due.
- **agency-professional**: client reports and proposals.
- **coaching-voice**: encouraging, for training material.
- **technical-docs**: precise and practical.

## Creating Custom Profiles

Add an entry to `config/voice-profiles.yaml`, using `john-williams` as the template, then pass its name with `--voice`.

/**
 * Craft notes: writing moves with a short public-domain example each.
 * The notes live in config/craft-notes.yaml.
 */

import fs from 'node:fs';
import yaml from 'js-yaml';

const FILE = new URL('../../config/craft-notes.yaml', import.meta.url);

export function loadCraftNotes() {
  return Object.entries(yaml.load(fs.readFileSync(FILE, 'utf8'))).map(([id, note]) => ({ id, ...note }));
}

/** The notes for one content type. Ones written for that type come before the ones for every type. */
export function craftNotesFor(type, limit = 5) {
  const notes = loadCraftNotes();
  return [
    ...notes.filter(n => n.for.includes(type)),
    ...notes.filter(n => n.for.includes('all')),
  ].slice(0, limit);
}

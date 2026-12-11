/**
 * Word export: turns markdown-style text into a .docx file buffer.
 * Headings, bullet lists, bold and italic are kept. Everything else is plain text.
 */

import { Document, HeadingLevel, Packer, Paragraph, TextRun } from 'docx';

const HEADINGS = [HeadingLevel.HEADING_1, HeadingLevel.HEADING_2, HeadingLevel.HEADING_3];

export function inlineRuns(text) {
  return text
    .split(/(\*\*[^*]+\*\*|\*[^*\s][^*]*\*)/)
    .filter(Boolean)
    .map(part => {
      if (/^\*\*[^*]+\*\*$/.test(part)) return new TextRun({ text: part.slice(2, -2), bold: true });
      if (/^\*[^*]+\*$/.test(part)) return new TextRun({ text: part.slice(1, -1), italics: true });
      return new TextRun(part);
    });
}

export function toDocxBuffer(text) {
  const children = text.split('\n').filter(line => line.trim()).map(line => {
    const heading = line.match(/^(#{1,3})\s+(.*)$/);
    if (heading) {
      return new Paragraph({ heading: HEADINGS[heading[1].length - 1], children: inlineRuns(heading[2]) });
    }
    const bullet = line.match(/^\s*[-*]\s+(.*)$/);
    if (bullet) return new Paragraph({ bullet: { level: 0 }, children: inlineRuns(bullet[1]) });
    return new Paragraph({ spacing: { after: 160 }, children: inlineRuns(line) });
  });

  return Packer.toBuffer(new Document({ sections: [{ children }] }));
}

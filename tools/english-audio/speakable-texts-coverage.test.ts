// Every text the run can speak plays a recorded clip: generated items of all
// three books (every stage, skill, kind and tier over many seeds) are asked
// what they speak, and each text must resolve through its book's audio map
// (or the daily mixed lookup) to clips whose files exist. The content-table
// coverage test (audio-coverage.test.ts) only sees the texts collect-items
// lists, so a text the items build at run time (a workbook sentence, a bare
// Look sentence, a list of match words) slipped past it to Web Speech.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { clipLookupFor, clipUrlsFor } from '../../src/ui/english/english-clip-urls';
import { collectSpeakableTexts } from './collect-speakable-texts';

const PUBLIC_DIR = join(__dirname, '..', '..', 'public');
const SEEDS = 40;

const texts = collectSpeakableTexts(SEEDS);

function unplayable(lookupBook: Parameters<typeof clipLookupFor>[0], own: boolean): string[] {
  return texts
    .filter((t) => {
      const urls = clipUrlsFor(clipLookupFor(own ? t.book : lookupBook), t.text);
      return urls === null || urls.some((url) => !existsSync(join(PUBLIC_DIR, url)));
    })
    .map((t) => `${t.from}: ${t.text}`);
}

describe('speakable English texts all have recorded clips', () => {
  it('collects texts from all three books', () => {
    for (const book of ['cec', 'look', 'look-wb'] as const) {
      expect(texts.filter((t) => t.book === book).length, book).toBeGreaterThan(50);
    }
  });

  it("every text resolves to existing clip files in its own book's map", () => {
    const missing = unplayable('cec', true);
    expect(missing.length, missing.slice(0, 60).join('\n')).toBe(0);
  });

  it('every text resolves in the daily lookup that mixes both maps', () => {
    const missing = unplayable('both', false);
    expect(missing.length, missing.slice(0, 60).join('\n')).toBe(0);
  });
});

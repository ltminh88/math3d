import { describe, expect, it } from 'vitest';
import { ENGLISH_BOOKS } from '../../src/english/english-books';
import { isEnglishPack } from '../../src/english/english-pack-contract';
import { createPackHandler } from './pack-handler';

const FAKE_SECRET = 'test-only-fake-phrase';

const item = (word: string) => ({
  kind: 'order-words',
  skillId: 'en-alphabet-order',
  source: 'pack',
  words: ['placeholder', word],
});

describe('pack handler item stages', () => {
  it('tags every item with its stage, in numeric stage order, skipping empty stages', async () => {
    const stages = {
      '10': { items: [item('ten')] },
      '3': { items: [] },
      '2': { items: [item('two-a'), item('two-b')] },
    };
    const handle = createPackHandler({
      packs: { cec: { version: 1, book: 'cec', stages } },
      bookStages: { cec: ENGLISH_BOOKS.cec.stages, look: 1, 'look-wb': 1 },
      getPassphrase: () => FAKE_SECRET,
      delay: async () => {},
    });
    const body = JSON.stringify({ passphrase: FAKE_SECRET, part: 'items', stage: 3 });
    const { pack } = JSON.parse((await handle('POST', body)).body);
    expect(pack.items.map((i: { words: string[] }) => i.words[1])).toEqual([
      'two-a',
      'two-b',
      'ten',
    ]);
    expect(pack.itemStages).toEqual([2, 2, 10]);
    expect(isEnglishPack(pack)).toBe(true);
  });
});

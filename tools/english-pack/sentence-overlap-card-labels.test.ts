import { describe, expect, it } from 'vitest';
import type { LocalPackFile } from './pack-handler';
import { findSentenceOverlaps, packSentences } from './sentence-overlap';

describe('packSentences: picture-card vocabulary labels', () => {
  const card = (word: string) => ({ word, picture: 'img:look-2-x' });
  const labelPack = (items: unknown[]): LocalPackFile => ({
    version: 1,
    book: 'look',
    stages: { '2': { items } },
  });
  const ownFile = { 'own.ts': "x = 'zib wug';\ny = 'Zibbet hums a tune';" };

  it('a two-word card label equal to own content passes in every card field', () => {
    const pack = labelPack([
      { kind: 'listen-pick-picture', word: 'zib wug', choices: [card('zib wug'), card('tib')] },
      { kind: 'match-pairs', pairs: [card('zib wug'), card('tib')] },
      { kind: 'word-search', rows: [], words: [{ ...card('zib wug'), row: 0, col: 0 }] },
      {
        kind: 'same-initial-sound',
        choices: [card('zib wug'), card('zap')],
        answers: ['zib wug', 'zap'],
      },
    ]);
    expect(packSentences(pack)).not.toContain('zib wug');
    expect(findSentenceOverlaps(packSentences(pack), ownFile)).toEqual([]);
  });

  it('a real sentence still fails, also when it sits in a card', () => {
    const pack = labelPack([
      { kind: 'listen-choose-sentence', sentence: 'Zib wug.', choices: ['Zib wug.', 'Tib.'] },
    ]);
    expect(findSentenceOverlaps(packSentences(pack), ownFile)).toEqual([
      { file: 'own.ts', line: 1 },
    ]);
    const board = labelPack([
      { kind: 'match-pairs', pairs: [card('Zibbet hums a tune.'), card('tib')] },
    ]);
    expect(findSentenceOverlaps(packSentences(board), ownFile)).toEqual([
      { file: 'own.ts', line: 2 },
    ]);
  });

  it('a label of 3 words is still checked', () => {
    const pack = labelPack([{ kind: 'match-pairs', pairs: [card('Zibbet hums a'), card('tib')] }]);
    expect(packSentences(pack)).toContain('zibbet hums a');
    expect(findSentenceOverlaps(packSentences(pack), ownFile)).toEqual([
      { file: 'own.ts', line: 2 },
    ]);
  });

  it('answers with a 3-word entry and joined card words stay checked', () => {
    const pack = labelPack([
      {
        kind: 'same-initial-sound',
        choices: [card('zib'), card('wug')],
        answers: ['Zibbet hums a', 'zib'],
      },
    ]);
    expect(packSentences(pack)).toContain('zibbet hums a');
    const plain = labelPack([{ kind: 'order-words', words: ['zib', 'wug'] }]);
    expect(findSentenceOverlaps(packSentences(plain), ownFile)).toEqual([
      { file: 'own.ts', line: 1 },
    ]);
  });

  it('sentence-match pairs carry sentences: a 2-word one still hits', () => {
    const pack = labelPack([
      {
        kind: 'match-pairs',
        skillId: 'en-lwb-sentence-match',
        pairs: [card('Zib can.'), card('Wug hops.'), card('Tib naps today.')],
      },
    ]);
    const own = { 'own.ts': "a = 'Zib can.';\nb = 'wug hops';" };
    expect(findSentenceOverlaps(packSentences(pack), own)).toEqual([
      { file: 'own.ts', line: 1 },
      { file: 'own.ts', line: 2 },
    ]);
  });

  it('a string with an end mark, or a card of another kind, is never a label', () => {
    const own = { 'own.ts': "a = 'zib wug';" };
    const ended = labelPack([
      { kind: 'listen-pick-picture', word: 'tib', choices: [card('Zib wug!'), card('tib')] },
    ]);
    expect(findSentenceOverlaps(packSentences(ended), own)).toEqual([{ file: 'own.ts', line: 1 }]);
    for (const quoted of ['"Zib wug!"', "'Zib wug.'", '“Zib wug?”', '(Zib wug.)', '[Zib wug!] '])
      expect(
        findSentenceOverlaps(
          packSentences(labelPack([{ kind: 'match-pairs', pairs: [card(quoted), card('tib')] }])),
          own,
        ),
        quoted,
      ).toEqual([{ file: 'own.ts', line: 1 }]);
    const other = labelPack([
      { kind: 'future-kind', choices: [card('zib wug')], answers: ['zib wug'] },
    ]);
    expect(packSentences(other)).toContain('zib wug');
  });

  it('a top-level word that is no card label stays checked', () => {
    const pack = labelPack([
      { kind: 'listen-pick-picture', word: 'zib wug', choices: [card('tib'), card('zap')] },
    ]);
    expect(packSentences(pack)).toContain('zib wug');
  });
});

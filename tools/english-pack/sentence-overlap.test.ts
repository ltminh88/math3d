import { describe, expect, it } from 'vitest';
import type { LocalPackFile } from './pack-handler';
import {
  extractSourceSentences,
  findSentenceOverlaps,
  normalizeSentence,
  packSentences,
} from './sentence-overlap';

const pack: LocalPackFile = {
  version: 1,
  book: 'look',
  stages: {
    '4': {
      items: [
        {
          kind: 'order-words',
          skillId: 'en-look-u1-pattern',
          source: 'pack',
          words: ['Zibbet', 'owns', 'kites'],
        },
        {
          kind: 'listen-choose-sentence',
          skillId: 'en-look-listen-sentence',
          source: 'pack',
          sentence: 'The quokka hums softly!',
          choices: ['The quokka hums softly!', 'Quokka naps.'],
        },
        { kind: 'trace-letter', skillId: 'en-look-trace', source: 'pack', letter: 'q' },
      ],
    },
  },
};

describe('normalizeSentence', () => {
  it('ignores case, punctuation, curly quotes and whitespace', () => {
    expect(normalizeSentence('  The QUOKKA,  hums… softly!! ')).toBe('the quokka hums softly');
    expect(normalizeSentence('It’s a pen.')).toBe(normalizeSentence("it's a pen"));
  });

  it('turns hyphens into spaces and keeps non-ASCII letters', () => {
    expect(normalizeSentence('A blue-green kite')).toBe('a blue green kite');
    expect(normalizeSentence('Café crème, señor!')).toBe('café crème señor');
  });
});

describe('packSentences', () => {
  it('keeps multi-word strings and joined word arrays, drops single words', () => {
    const s = packSentences(pack);
    expect(s).toContain('zibbet owns kites');
    expect(s).toContain('the quokka hums softly');
    expect(s).toContain('quokka naps');
    expect(s).not.toContain('q');
    expect(s).not.toContain('en look trace');
  });
});

describe('extractSourceSentences', () => {
  it('reads quoted literals and string arrays with their line', () => {
    const source = [
      "const a = 'one';",
      'const b = { words: ["Zibbet", \'owns\', "kites"], q: `What is this?` };',
      "const c = 'The quokka hums softly.';",
    ].join('\n');
    const found = extractSourceSentences(source);
    expect(found).toContainEqual({ sentence: 'zibbet owns kites', line: 2 });
    expect(found).toContainEqual({ sentence: 'what is this', line: 2 });
    expect(found).toContainEqual({ sentence: 'the quokka hums softly', line: 3 });
    expect(found.some((f) => f.sentence === 'one')).toBe(false);
  });

  it("skips comment lines (their apostrophes) and keeps the following lines' numbers", () => {
    const source = [
      "/** The book's own words. */",
      '',
      "  // U1: What's this? — It's a ___.",
      '  1: [',
      "    { words: [\"It's\", 'a', 'pen'] },",
    ].join('\n');
    expect(extractSourceSentences(source)).toEqual([{ sentence: 'its a pen', line: 5 }]);
  });
});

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

  it('a top-level word that is no card label stays checked', () => {
    const pack = labelPack([
      { kind: 'listen-pick-picture', word: 'zib wug', choices: [card('tib'), card('zap')] },
    ]);
    expect(packSentences(pack)).toContain('zib wug');
  });
});

describe('findSentenceOverlaps (substring)', () => {
  it('flags a pack sentence of 3+ words inside a longer own string, on word boundaries', () => {
    const files = {
      'a.ts': "x = 'Look! The quokka hums softly today.';",
      'b.ts': "y = 'Zibbet owns kitesurfing gear.';",
      'c.ts': "z = 'Big quokka naps here.';",
    };
    expect(findSentenceOverlaps(packSentences(pack), files)).toEqual([{ file: 'a.ts', line: 1 }]);
  });
});

describe('findSentenceOverlaps', () => {
  it('lists every content location equal to a pack sentence, and nothing when clean', () => {
    const files = {
      'src/english/content/a.ts': "x = ['zibbet', 'OWNS', 'kites.'];\ny = 'Own words here.';",
      'src/english/content/b.ts': "z = 'Something else entirely.';",
    };
    expect(findSentenceOverlaps(packSentences(pack), files)).toEqual([
      { file: 'src/english/content/a.ts', line: 1 },
    ]);
    expect(
      findSentenceOverlaps(packSentences(pack), { 'b.ts': files['src/english/content/b.ts'] }),
    ).toEqual([]);
  });
});

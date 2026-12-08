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

// Letter-only runs are not sentences (R367): "c-a-t" normalizes to "c a t" and
// "a b c" is three one-letter words — neither may count as a sentence on
// either side, so they never overlap. A real sentence that merely contains a
// one-letter word ("I am a boy", "this is the letter b") still is one.
const letterPack: LocalPackFile = {
  version: 1,
  book: 'look',
  stages: {
    '4': {
      items: [
        {
          kind: 'order-words',
          skillId: 'en-look-u1-pattern',
          source: 'pack',
          words: ['c', 'a', 't'],
        },
        {
          kind: 'listen-choose-sentence',
          skillId: 'en-look-listen-sentence',
          source: 'pack',
          sentence: 'This is the letter b!',
          choices: ['This is the letter b!', 'Letter c.'],
        },
      ],
    },
  },
};

describe('letter-only runs are not sentences (R367)', () => {
  it('packSentences drops a letter run but keeps a real sentence with a one-letter word', () => {
    const s = packSentences(letterPack);
    expect(s).not.toContain('c a t');
    expect(s).toContain('this is the letter b');
  });

  it("extractSourceSentences drops 'c-a-t', 'a b c' and '1 2 3' but keeps 'I am a boy'", () => {
    const source = [
      "const a = 'c-a-t';",
      "const b = 'a b c';",
      "const c = '1 2 3';",
      "const d = 'I am a boy.';",
    ].join('\n');
    const found = extractSourceSentences(source);
    expect(found.some((f) => f.sentence === 'c a t')).toBe(false);
    expect(found.some((f) => f.sentence === 'a b c')).toBe(false);
    expect(found.some((f) => f.sentence === '1 2 3')).toBe(false);
    expect(found).toContainEqual({ sentence: 'i am a boy', line: 4 });
  });

  it("'c-a-t' against pack 'c a t' and 'a b c' do not overlap", () => {
    const files = {
      'a.ts': "x = 'c-a-t';",
      'b.ts': "y = 'a b c';",
    };
    expect(findSentenceOverlaps(packSentences(letterPack), files)).toEqual([]);
  });

  it('a real sentence equal to a pack sentence still overlaps', () => {
    const files = { 'a.ts': "x = 'The quokka hums softly!';" };
    expect(findSentenceOverlaps(packSentences(pack), files)).toEqual([{ file: 'a.ts', line: 1 }]);
  });

  it('a pack sentence of 3+ words with a one-letter word inside is still caught', () => {
    const files = { 'a.ts': "x = 'Look! This is the letter b today.';" };
    expect(findSentenceOverlaps(packSentences(letterPack), files)).toEqual([
      { file: 'a.ts', line: 1 },
    ]);
  });
});

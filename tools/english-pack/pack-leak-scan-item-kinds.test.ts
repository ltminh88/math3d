import { describe, expect, it } from 'vitest';
import { collectPackStrings } from './pack-leak-scan';

describe('collectPackStrings: true-false items', () => {
  it('collects the sentence, never the picture keys', () => {
    const strings = collectPackStrings({
      'look-wb': {
        version: 1,
        book: 'look-wb',
        stages: {
          '2': {
            items: [
              {
                kind: 'true-false',
                skillId: 'en-lwb-true-false',
                source: 'pack',
                pictures: ['img:scene-key-one', 'img:scene-key-two'],
                sentence: 'Quokka statement line.',
                answer: false,
              },
            ],
          },
        },
      },
    });
    expect(strings).toContain('Quokka statement line.');
    expect(strings.some((s) => s.includes('scene-key'))).toBe(false);
  });
});

describe('collectPackStrings: number-pictures items', () => {
  it('collects every line and the lines as a bundle would hold them, never the picture keys', () => {
    const lines = ['Wombat line number one.', 'Wombat line number two.', 'Wombat line three.'];
    const strings = collectPackStrings({
      'look-wb': {
        version: 1,
        book: 'look-wb',
        stages: {
          '5': {
            items: [
              {
                kind: 'number-pictures',
                skillId: 'en-lwb-picture-order',
                source: 'pack',
                lines,
                pictures: ['img:board-key-one', 'img:board-key-two', '🐟'],
                order: [2, 0, 1],
              },
            ],
          },
        },
      },
    });
    for (const line of lines) expect(strings).toContain(line);
    expect(strings).toContain(JSON.stringify(lines));
    expect(strings.some((s) => s.includes('board-key'))).toBe(false);
  });
});

describe('collectPackStrings: workbook variants', () => {
  it('collects the sentences of a sentence board, never the prompt or spelling picture keys', () => {
    const strings = collectPackStrings({
      'look-wb': {
        version: 1,
        book: 'look-wb',
        stages: {
          '6': {
            items: [
              {
                kind: 'match-pairs',
                skillId: 'en-lwb-sentence-match',
                source: 'pack',
                pairs: [
                  { word: 'Numbat sits by the lake.', picture: 'img:numbat-key' },
                  { word: 'Bilby runs to the hill.', picture: 'img:bilby-key' },
                ],
              },
              {
                kind: 'fill-pattern',
                skillId: 'en-look-u2-pattern',
                source: 'pack',
                sentence: ['Platypus', 'swims', 'in', 'water'],
                blankIndex: 3,
                options: ['water', 'sand', 'grass'],
                picture: 'img:fill-key-water',
              },
              {
                kind: 'order-words',
                skillId: 'en-lwb-spell',
                source: 'pack',
                words: ['c', 'a', 't'],
                picture: 'img:spell-key-cat',
              },
            ],
          },
        },
      },
    });
    expect(strings).toContain('Numbat sits by the lake.');
    expect(strings).toContain('Platypus swims in water');
    expect(strings.some((s) => s.includes('-key'))).toBe(false);
  });
});

describe('collectPackStrings: word-search items', () => {
  it('collects the grid rows as one string, never the picture keys', () => {
    const rows = ['penxqz', 'qzxqkx', 'xqzxiz', 'zxqztq', 'qzxqex', 'drumqz'];
    const strings = collectPackStrings({
      'look-wb': {
        version: 1,
        book: 'look-wb',
        stages: {
          '4': {
            items: [
              {
                kind: 'word-search',
                skillId: 'en-lwb-word-search',
                source: 'pack',
                rows,
                words: [{ word: 'pen', picture: 'img:grid-key-pen', row: 0, col: 0, across: true }],
                showWords: true,
              },
            ],
          },
        },
      },
    });
    expect(strings).toContain(rows.join(' '));
    expect(strings.some((s) => s.includes('grid-key'))).toBe(false);
  });
});

describe('collectPackStrings: place-sticker items', () => {
  it('collects the command and place phrases, never the picture keys', () => {
    const strings = collectPackStrings({
      'look-wb': {
        version: 1,
        book: 'look-wb',
        stages: {
          '2': {
            items: [
              {
                kind: 'place-sticker',
                skillId: 'en-lwb-place-sticker',
                source: 'pack',
                instruction: 'Put the quokka under the wombat bench.',
                stickers: [{ word: 'quokka', picture: 'img:sticker-key-quokka' }],
                places: [
                  {
                    phrase: 'under the wombat bench',
                    anchor: 'wombat bench',
                    picture: 'img:place-key-bench',
                  },
                ],
                answerSticker: 0,
                answerPlace: 0,
              },
            ],
          },
        },
      },
    });
    expect(strings).toContain('Put the quokka under the wombat bench.');
    expect(strings).toContain('under the wombat bench');
    expect(strings.some((s) => s.includes('-key'))).toBe(false);
  });
});

describe('collectPackStrings: color-by-text items', () => {
  it('collects the sentence and a long choice word, never the picture keys', () => {
    const strings = collectPackStrings({
      'look-wb': {
        version: 1,
        book: 'look-wb',
        stages: {
          '2': {
            items: [
              {
                kind: 'color-by-text',
                skillId: 'en-lwb-color-by-text',
                source: 'pack',
                sentence: 'The refrigerator is mauve.',
                colors: [{ word: 'mauve', picture: 'img:color-key-mauve' }],
                objects: [{ word: 'refrigerator', picture: 'img:object-key-refrigerator' }],
                answerColor: 0,
                answerObject: 0,
              },
            ],
          },
        },
      },
    });
    expect(strings).toContain('The refrigerator is mauve.');
    // A single-token choice word is only scanned at 12+ characters, so the
    // object word above proves the choices themselves are collected.
    expect(strings).toContain('refrigerator');
    expect(strings.some((s) => s.includes('-key'))).toBe(false);
  });
});

  it('collects the prompt and hint, never the picture keys', () => {
    const strings = collectPackStrings({
      'look-wb': {
        version: 1,
        book: 'look-wb',
        stages: {
          '5': {
            items: [
              {
                source: 'pack',
                prompt: 'Who is quokka-kind?',
                value: 'quokka-kind',
                hint: 'Look for someone wombat-sharing.',
                options: [{ word: 'quokka', picture: 'img:scene-key-quokka' }],
                answer: 0,
              },
            ],
          },
        },
      },
    });
    expect(strings).toContain('Who is quokka-kind?');
    expect(strings).toContain('Look for someone wombat-sharing.');
    expect(strings.some((s) => s.includes('-key'))).toBe(false);
  });
});

describe('collectPackStrings: case-pair items', () => {
  it('collects the prompt and key word', () => {
    const strings = collectPackStrings({
      'look-wb': {
        version: 1,
        book: 'look-wb',
        stages: {
          '4': {
            items: [
              {
                kind: 'case-pair',
                skillId: 'en-lwb-case-pair',
                source: 'pack',
                prompt: 'Which letter goes with quokka?',
                letter: 'a',
                keyWord: 'quokka-apple',
                choices: ['b', 'a', 'e', 'g'],
                answer: 1,
              },
            ],
          },
        },
      },
    });
    expect(strings).toContain('Which letter goes with quokka?');
    expect(strings).toContain('quokka-apple');
  });
});

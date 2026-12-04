import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import type { PackSet } from './pack-handler';
import { collectPackStrings, scanDeployForLeaks } from './pack-leak-scan';

const LONG = 'Quokka placeholder sentence here.';
const PACKS: PackSet = {
  cec: {
    version: 1,
    book: 'cec',
    stages: {
      '1': {
        items: [
          {
            kind: 'order-words',
            skillId: 'en-alphabet-order',
            source: 'pack',
            words: ['Zibbet', 'owns', 'kites'],
          },
          {
            kind: 'listen-choose-sentence',
            skillId: 'en-listen-sentence',
            source: 'pack',
            sentence: LONG,
            choices: [LONG, 'short one', 'a b c', 'singleword', 'longsingleword'],
          },
          {
            kind: 'same-initial-sound',
            skillId: 'en-initial-sound-match',
            source: 'pack',
            choices: [{ word: 'zq', picture: 'picture-key-long-name' }],
          },
        ],
        images: { 'picture-key-long-name': 'data:image/webp;base64,QUJDREVGR0hJSktM' },
      },
    },
  },
};

let dir = '';
afterEach(() => {
  if (dir) rmSync(dir, { recursive: true, force: true });
});

describe('collectPackStrings', () => {
  it('collects spaced strings of 8+ chars, others of 12+, word arrays joined and as JSON', () => {
    const strings = collectPackStrings(PACKS);
    expect(strings).toContain(LONG);
    expect(strings).toContain('Zibbet owns kites');
    expect(strings).toContain('data:image/webp;base64,QUJDREVGR0hJSktM');
    expect(strings).toContain('short one');
    expect(strings).toContain('longsingleword');
    expect(strings).toContain('["Zibbet","owns","kites"]');
    expect(strings).not.toContain('a b c');
    expect(strings).not.toContain('singleword');
    expect(strings).not.toContain('en-alphabet-order');
    expect(strings).not.toContain('listen-choose-sentence');
    expect(strings).not.toContain('picture-key-long-name');
  });
});

describe('scanDeployForLeaks', () => {
  function deploy(files: Record<string, string>): string {
    dir = mkdtempSync(join(tmpdir(), 'leak-scan-'));
    for (const [path, text] of Object.entries(files)) {
      mkdirSync(dirname(join(dir, path)), { recursive: true });
      writeFileSync(join(dir, path), text);
    }
    return dir;
  }

  it('passes a clean deploy folder and ignores only api/english-pack.mjs', () => {
    const root = deploy({
      'index.html': '<p>own</p>',
      'api/english-pack.mjs': `x=${JSON.stringify(LONG)}`,
    });
    expect(scanDeployForLeaks(root, collectPackStrings(PACKS))).toEqual([]);
  });

  it('reports every static file holding a pack string, nested and other api/ files too', () => {
    const root = deploy({
      'index.html': '<p>own</p>',
      'api/english-pack.mjs': LONG,
      'api/other.js': 'const s = ["Zibbet","owns","kites"];',
      'assets/short.js': 'x = "short one";',
      'assets/app-1.js': `const s = "${LONG}";`,
      'deep/x/data.json': 'Zibbet owns kites',
      'apidocs/readme.txt': LONG,
    });
    expect(scanDeployForLeaks(root, collectPackStrings(PACKS)).sort()).toEqual([
      'api/other.js',
      'apidocs/readme.txt',
      'assets/app-1.js',
      'assets/short.js',
      'deep/x/data.json',
    ]);
  });
});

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
  it('collects the sentences of a sentence board, never the option or spelling picture keys', () => {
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
                options: ['water', 'sand'],
                optionPictures: ['img:option-key-water', 'img:option-key-sand'],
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

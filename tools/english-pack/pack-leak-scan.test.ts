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

describe('scanDeployForLeaks: picture-card vocabulary labels', () => {
  const card = (word: string) => ({ word, picture: 'img:look-2-card' });
  const labelPacks = (items: unknown[]): PackSet => ({
    look: { version: 1, book: 'look', stages: { '2': { items } } },
  });
  const bundle = (text: string): string => {
    dir = mkdtempSync(join(tmpdir(), 'leak-scan-'));
    writeFileSync(join(dir, 'app.js'), text);
    return dir;
  };

  it('a 1–2 word card label our own bundle also has is no leak, in every card field', () => {
    const packs = labelPacks([
      {
        kind: 'listen-pick-picture',
        word: 'quokka hat',
        choices: [card('quokka hat'), card('tib')],
      },
      { kind: 'match-pairs', pairs: [card('quokka hat'), card('numbatcastle')] },
      { kind: 'word-search', rows: [], words: [{ ...card('quokka hat'), row: 0, col: 0 }] },
      {
        kind: 'same-initial-sound',
        choices: [card('quokka hat'), card('quill')],
        answers: ['quokka hat', 'quill'],
      },
    ]);
    const root = bundle('const words = ["quokka hat", "numbatcastle"]; x = "quokka hat quill";');
    expect(scanDeployForLeaks(root, collectPackStrings(packs))).toEqual([]);
  });

  it('a 2-word card with an end mark inside closing quotes still leaks', () => {
    const packs = labelPacks([
      { kind: 'listen-pick-picture', word: 'tib', choices: [card('"Quokka sings!"'), card('tib')] },
    ]);
    expect(
      scanDeployForLeaks(bundle('x = \'"Quokka sings!"\';'), collectPackStrings(packs)),
    ).toEqual(['app.js']);
  });

  it('a 2-word sentence of a sentence-match pair still leaks', () => {
    const packs = labelPacks([
      {
        kind: 'match-pairs',
        skillId: 'en-lwb-sentence-match',
        pairs: [card('Quokka sings.'), card('Numbat naps.'), card('Bilby hops away.')],
      },
    ]);
    expect(scanDeployForLeaks(bundle('x = "Quokka sings.";'), collectPackStrings(packs))).toEqual([
      'app.js',
    ]);
  });

  it('the same two words in a sentence field still leak', () => {
    const packs = labelPacks([
      { kind: 'listen-choose-sentence', sentence: 'quokka hat', choices: ['quokka hat', 'tib'] },
    ]);
    expect(scanDeployForLeaks(bundle('x = "quokka hat";'), collectPackStrings(packs))).toEqual([
      'app.js',
    ]);
  });

  it('a label of 3 words still leaks, and so does a top-level word that is no card label', () => {
    const three = labelPacks([
      { kind: 'match-pairs', pairs: [card('big quokka hat'), card('tib')] },
    ]);
    expect(scanDeployForLeaks(bundle('x = "big quokka hat";'), collectPackStrings(three))).toEqual([
      'app.js',
    ]);
    const lone = labelPacks([
      { kind: 'listen-pick-picture', word: 'quokka hat', choices: [card('tib'), card('zap')] },
    ]);
    expect(scanDeployForLeaks(bundle('x = "quokka hat";'), collectPackStrings(lone))).toEqual([
      'app.js',
    ]);
  });
});

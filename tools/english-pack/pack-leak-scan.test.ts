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
            choices: [LONG, 'short one'],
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
  it('collects content strings of 12+ chars and joined word arrays, not metadata', () => {
    const strings = collectPackStrings(PACKS);
    expect(strings).toContain(LONG);
    expect(strings).toContain('Zibbet owns kites');
    expect(strings).toContain('data:image/webp;base64,QUJDREVGR0hJSktM');
    expect(strings).not.toContain('short one');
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

  it('passes a clean deploy folder and ignores the api/ function', () => {
    const root = deploy({
      'index.html': '<p>own</p>',
      'api/english-pack.mjs': `x=${JSON.stringify(LONG)}`,
    });
    expect(scanDeployForLeaks(root, collectPackStrings(PACKS))).toEqual([]);
  });

  it('reports every static file holding a pack string, nested ones too', () => {
    const root = deploy({
      'index.html': '<p>own</p>',
      'assets/app-1.js': `const s = "${LONG}";`,
      'deep/x/data.json': 'Zibbet owns kites',
      'apidocs/readme.txt': LONG,
    });
    expect(scanDeployForLeaks(root, collectPackStrings(PACKS)).sort()).toEqual([
      'apidocs/readme.txt',
      'assets/app-1.js',
      'deep/x/data.json',
    ]);
  });
});

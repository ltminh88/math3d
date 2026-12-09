import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { applyProductRename } from '../config/load-golden-trace-for-tests';
import { applyEnglishTermOverrides } from './english-term-overrides';

type Corpus = { mapEntries: [string, string][]; entries: [string, string, string][] };

// Generated from the ORIGINAL translator by tools/recovery/golden/generate-golden-traces.mjs.
// The corpus file is never edited: it stays the record of the original build.
const corpus: Corpus = JSON.parse(
  readFileSync(new URL('../../tests/parity/golden/i18n-corpus.json', import.meta.url), 'utf8'),
);

// Every expectation below is the original corpus value passed through the phase 09 rename
// (math3d / VLM), so the table and translator equal the original ones modulo the rename.
const rename = applyProductRename;
const renamedEntries = corpus.entries.map((e) => e.map(rename) as [string, string, string]);
// The original left the multiplication hint ladder (count the groups, worked answer) and the
// stone groups' aria-label half in Vietnamese; their long-text output is now fully English.
const count = (n: string, noun: string) => (n === '1' ? `1 ${noun}` : `${n} ${noun}s`);
const fullEnglishHints = (ln: string) =>
  ln
    .replace(
      /Có (\d+) nhóm, mỗi nhóm (\d+) stones\. Hãy đếm từng nhóm nhé!/g,
      (_, a, b) =>
        `There ${a === '1' ? 'is' : 'are'} ${count(a, 'group')} of ${count(b, 'stone')}. Count each group!`,
    )
    .replace(
      /(\d+) nhóm, mỗi nhóm (\d+) stones: (\d+ × \d+ = \d+)\. Mình cùng thử lại nhé!/g,
      (_, a, b, work) => `${count(a, 'group')} of ${count(b, 'stone')}: ${work}. Let's try again!`,
    )
    .replace(
      /aria-label="(\d+) nhóm, mỗi nhóm có (\d+) stones"/g,
      (_, a, b) => `aria-label="${count(a, 'group')} of ${count(b, 'stone')}"`,
    );
// English outputs also pass through the documented English term overrides (QA m-9).
const expectedEnEntries = renamedEntries.map(
  ([input, cn, ln]) =>
    [
      input,
      applyEnglishTermOverrides(cn),
      applyEnglishTermOverrides(fullEnglishHints(ln)),
    ] as const,
);

function fakeStorage(initial: Record<string, string>) {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
  };
}

// The language is read once at module evaluation, so each case imports a fresh module.
async function loadTranslator(storage: unknown) {
  vi.resetModules();
  vi.stubGlobal('localStorage', storage);
  return import('./legacy-translator');
}

afterEach(() => vi.unstubAllGlobals());

describe('legacy translator vs original golden corpus (after the math3d/VLM rename)', () => {
  it('keeps the original table entries and key order', async () => {
    const { LEGACY_TRANSLATIONS_EN } = await import('./legacy-translations-en');
    const expected = corpus.mapEntries.map(([vi, en]) => [rename(vi), rename(en)]);
    expect(Object.entries(LEGACY_TRANSLATIONS_EN)).toEqual(expected);
    // Guard against a vacuous mapping: the rename really touched the original table.
    expect(expected.filter(([vi], i) => vi !== corpus.mapEntries[i]?.[0]).length).toBeGreaterThan(
      10,
    );
    expect(JSON.stringify(LEGACY_TRANSLATIONS_EN)).not.toMatch(/Milo|MILO/);
  });

  it('matches original Cn and Ln for every corpus string in en', async () => {
    const t = await loadTranslator(fakeStorage({ aigame3d_language: 'en' }));
    expect(t.getLegacyLanguage()).toBe('en');
    expect(corpus.entries.length).toBeGreaterThan(1000);
    const mismatches = expectedEnEntries.filter(
      ([input, cn, ln]) => t.translateText(input) !== cn || t.translateLongText(input) !== ln,
    );
    expect(mismatches).toEqual([]);
  });

  it('a stored math3d.settings language wins over the legacy key', async () => {
    const storage = fakeStorage({
      aigame3d_language: 'en',
      'math3d.settings': JSON.stringify({ lang: 'vi' }),
    });
    expect((await loadTranslator(storage)).getLegacyLanguage()).toBe('vi');
  });

  it('is the identity in vi (default, unknown value, or storage failure)', async () => {
    const throwing = {
      getItem: () => {
        throw new Error('blocked');
      },
    };
    for (const storage of [fakeStorage({}), fakeStorage({ aigame3d_language: 'fr' }), throwing]) {
      const t = await loadTranslator(storage);
      expect(t.getLegacyLanguage()).toBe('vi');
      for (const [input] of renamedEntries) {
        expect(t.translateText(input)).toBe(input);
        expect(t.translateLongText(input)).toBe(input);
      }
    }
  });

  it('persists the language in math3d.settings, never in the legacy key', async () => {
    const storage = fakeStorage({ aigame3d_language: 'vi' });
    const t = await loadTranslator(storage);
    t.setLegacyLanguage('en');
    expect(JSON.parse(storage.data.get('math3d.settings') ?? '{}').lang).toBe('en');
    expect(storage.data.get('aigame3d_language')).toBe('vi');
    expect(t.getLegacyLanguage()).toBe('en');
    expect(t.translateText('Đóng')).toBe('Close');
  });

  it('translates DOM text nodes (exact match) and aria-label/title only', async () => {
    const t = await loadTranslator(fakeStorage({ aigame3d_language: 'en' }));
    const texts = [{ nodeValue: 'Đóng' }, { nodeValue: ' Đóng ' }, { nodeValue: null }];
    const attrs = new Map([
      ['aria-label', 'Bản đồ'],
      ['title', 'Phóng to'],
    ]);
    const element = {
      getAttribute: (n: string) => attrs.get(n) ?? null,
      setAttribute: (n: string, v: string) => void attrs.set(n, v),
    };
    const root = { querySelectorAll: () => [element] };
    vi.stubGlobal('NodeFilter', { SHOW_TEXT: 4 });
    vi.stubGlobal('document', {
      createTreeWalker: (node: unknown, filter: number) => {
        expect([node, filter]).toEqual([root, 4]);
        let i = 0;
        return { nextNode: () => texts[i++] ?? null };
      },
    });
    t.translateDomTree(root as unknown as ParentNode & Node);
    expect(texts.map((n) => n.nodeValue)).toEqual(['Close', ' Đóng ', '']);
    expect([...attrs.values()]).toEqual(['Map', 'Zoom in']);
  });
});

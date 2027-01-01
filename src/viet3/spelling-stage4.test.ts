// The words and sentences of stage 4: two ways to write a sound, and only one of them is right.
import { describe, expect, it } from 'vitest';
import { LETTER_PAIRS, SPELLING_SENTENCES, SPELLING_WORDS } from './spelling-stage4';

/** The letters a syllable begins with, as far as this stage goes. */
const beginningOf = (syllable: string): string =>
  /^(ngh|ng|gh|gi|g|tr|ch|c|kh|k|s|x)/.exec(syllable.toLowerCase())?.[0] ?? '';
const firstVowel = (rest: string): string => rest.normalize('NFD').charAt(0).toLowerCase();
/** k, gh and ngh stand before i, e and ê, and nowhere else; c, g and ng never do. */
function spelledByRule(syllable: string): boolean {
  const beginning = beginningOf(syllable);
  const high = /[iey]/.test(firstVowel(syllable.slice(beginning.length)));
  if (['k', 'gh', 'ngh'].includes(beginning)) return high;
  return ['c', 'g', 'ng'].includes(beginning) ? !high : true;
}
const syllablesOf = (text: string): string[] => text.split(/[\s,.]+/).filter(Boolean);
const swapped = (letters: string): string => {
  const pair = LETTER_PAIRS.find((one) => one.includes(letters as never)) as readonly string[];
  return (pair[0] === letters ? pair[1] : pair[0]) as string;
};
const all = Object.values(SPELLING_WORDS).flat();
const RULED = ['c/k', 'g/gh', 'ng/ngh'];

describe('the words of stage 4', () => {
  it('are 64 words of two syllables, twelve or more for each pair of letters, none twice', () => {
    expect(all).toHaveLength(64);
    for (const [pair, words] of Object.entries(SPELLING_WORDS))
      expect(words.length, pair).toBeGreaterThanOrEqual(12);
    for (const [right] of all) expect(syllablesOf(right), right).toHaveLength(2);
    const forms = all.flat();
    expect(new Set(forms).size).toBe(forms.length);
  });

  it('are misspelt in one place only, with the other letters of their pair, in both directions', () => {
    for (const [pair, words] of Object.entries(SPELLING_WORDS)) {
      const wrongly = new Set<string>();
      for (const [right, wrong] of words) {
        const changed = syllablesOf(right).flatMap((one, at) => {
          const other = syllablesOf(wrong)[at] as string;
          return one === other ? [] : [[one, other] as const];
        });
        expect(changed, right).toHaveLength(1);
        const [[one, other]] = changed as [readonly [string, string]];
        const letters = beginningOf(one);
        expect(pair.split('/'), right).toContain(letters);
        expect(other, right).toBe(`${swapped(letters)}${one.slice(letters.length)}`);
        wrongly.add(letters);
      }
      expect(wrongly.size, pair).toBe(2);
    }
  });

  it('break the rule of k, gh and ngh where they are misspelt, and keep it everywhere else', () => {
    for (const [pair, words] of Object.entries(SPELLING_WORDS))
      for (const [right, wrong] of words) {
        for (const one of syllablesOf(right)) expect(spelledByRule(one), right).toBe(true);
        if (RULED.includes(pair))
          expect(syllablesOf(wrong).every(spelledByRule), wrong).toBe(false);
      }
  });
});

describe('the sentences of stage 4', () => {
  it('are 48 short ones, each with two gaps for the same pair of letters, none in the first word', () => {
    const sentences = Object.entries(SPELLING_SENTENCES).flatMap(([pair, texts]) =>
      texts.map((text) => ({ pair, text })),
    );
    expect(sentences).toHaveLength(48);
    expect(new Set(sentences.map(({ text }) => text)).size).toBe(48);
    for (const { pair, text } of sentences) {
      const gaps = [...text.matchAll(/\[(\w+)\]/g)];
      expect(gaps, text).toHaveLength(2);
      for (const [, letters] of gaps) expect(pair.split('/'), text).toContain(letters);
      const plain = text.replace(/[[\]]/g, '');
      expect(text.split(' ')[0], text).not.toContain('[');
      expect(plain.length, plain).toBeLessThanOrEqual(46);
      expect(plain, plain).toMatch(/^\p{Lu}[^.?!]*\.$/u);
      for (const one of syllablesOf(plain))
        expect(spelledByRule(one), `${one}: ${plain}`).toBe(true);
      if (!RULED.includes(pair)) continue;
      for (const [, letters, rest] of text.matchAll(/\[(\w+)\](\p{L}+)/gu))
        expect(spelledByRule(`${swapped(letters as string)}${rest}`), `${rest}: ${plain}`).toBe(
          false,
        );
    }
  });

  it('ask for each order of the two letters often enough, in every pair for three of the four', () => {
    const orders = new Map<string, number>();
    for (const [pair, texts] of Object.entries(SPELLING_SENTENCES)) {
      const here = new Set<string>();
      for (const text of texts) {
        const order = [...text.matchAll(/\[(\w+)\]/g)].map(([, one]) =>
          pair.split('/').indexOf(one as string),
        );
        here.add(order.join());
        orders.set(order.join(), (orders.get(order.join()) ?? 0) + 1);
      }
      expect(here.size, pair).toBeGreaterThanOrEqual(3);
    }
    for (const order of ['0,0', '0,1', '1,0', '1,1'])
      expect(orders.get(order), order).toBeGreaterThanOrEqual(8);
  });
});

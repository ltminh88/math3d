import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../../../learning/seeded-rng';
import type { SkillTier } from '../../../learning/skill-tiers';
import { LOOK_PATTERN_SENTENCES } from '../../content/look/look-patterns';
import { lookWordByName } from '../../content/look/look-units';
import { PICTURE_FILL_UNITS } from '../../content/look-wb/look-wb-kind-support';
import { lookAlike } from '../../content/look-wb/look-wb-look-alike-families';
import { lookWbUnitForStage } from '../../content/look-wb/look-wb-units';
import type { EnglishSkillId, FillPatternItem } from '../../english-types';
import { generateItem } from '../item-generators';
import { createScriptedPlanner } from '../scripted-planner';

const unit = lookWbUnitForStage(3);
const TIERS = [1, 2, 3] as const satisfies readonly SkillTier[];
const SEEDS = 200;

function pictureFill(skillId: EnglishSkillId, tier: SkillTier, seed: number): FillPatternItem {
  const item = generateItem(skillId, 'fill-pattern', tier, unit, mulberry32(seed), {
    pictureFill: true,
  });
  if (item.kind !== 'fill-pattern') throw new Error(`unexpected kind ${item.kind}`);
  return item;
}

const bankWord = (word: string): string => (lookWordByName(word) ? word : word.replace(/s$/, ''));
const pictureOf = (word: string): string | undefined =>
  lookWordByName(bankWord(word))?.picture ?? undefined;
const frameOf = (words: readonly string[]): string => words.slice(0, -1).join(' ');

/** The sentence frames of a unit that end in `word`. */
const framesEndingIn = (n: number, word: string): string[] =>
  (LOOK_PATTERN_SENTENCES[n] ?? [])
    .filter((s) => s.words[s.words.length - 1] === word)
    .map((s) => frameOf(s.words));

function eachItem(check: (item: FillPatternItem, n: number, label: string) => void): void {
  for (const n of PICTURE_FILL_UNITS) {
    const skillId = `en-look-u${n}-pattern` as EnglishSkillId;
    for (const tier of TIERS) {
      for (let seed = 0; seed < SEEDS; seed++) {
        const item = pictureFill(skillId, tier, seed);
        check(item, n, `u${n} t${tier} "${item.sentence.join(' ')}" [${item.options.join(', ')}]`);
      }
    }
  }
}

describe('picture fill wording', () => {
  it('asks a question the sentence answers: never "Whose toy is this?" for "This is my train."', () => {
    for (const n of PICTURE_FILL_UNITS) {
      const skillId = `en-look-u${n}-pattern` as EnglishSkillId;
      for (let seed = 0; seed < SEEDS; seed++) {
        const item = pictureFill(skillId, 2, seed);
        expect(item.question, item.sentence.join(' ')).not.toBe('Whose toy is this?');
      }
    }
  });
});

describe('picture fill (read the words, match the picture)', () => {
  it('is deterministic per seed', () => {
    expect(pictureFill('en-look-u2-pattern', 2, 9)).toEqual(
      pictureFill('en-look-u2-pattern', 2, 9),
    );
  });

  it('runs only on its supported units; every other unit throws', () => {
    expect(PICTURE_FILL_UNITS).toEqual([1, 2, 5, 6]);
    for (let n = 1; n <= 12; n++) {
      const make = () => pictureFill(`en-look-u${n}-pattern` as EnglishSkillId, 2, 1);
      if (PICTURE_FILL_UNITS.includes(n)) expect(make).not.toThrow();
      else expect(make, `unit ${n}`).toThrow(/picture fill/);
    }
  });

  it('shows a LOOK sentence with its last word blank and the answer as the prompt picture', () => {
    eachItem((item, n, label) => {
      const bank = LOOK_PATTERN_SENTENCES[n] ?? [];
      const source = bank.find((s) => s.words.join(' ') === item.sentence.join(' '));
      expect(source, label).toBeDefined();
      const asked =
        source?.question === 'Whose toy is this?' ? 'What toy is this?' : source?.question;
      expect(item.question, label).toBe(asked);
      expect(item.blankIndex, label).toBe(item.sentence.length - 1);
      expect(item.picture, label).toBe(pictureOf(item.sentence[item.blankIndex] as string));
    });
  });

  it('offers at least 3 words and no option pictures', () => {
    eachItem((item, _n, label) => {
      expect(item.options.length, label).toBeGreaterThanOrEqual(3);
      expect(new Set(item.options).size, label).toBe(item.options.length);
      expect(item, label).not.toHaveProperty('optionPictures');
    });
  });

  it('every option completes the same sentence frame as the answer', () => {
    eachItem((item, n, label) => {
      const frame = frameOf(item.sentence);
      for (const option of item.options) {
        expect(framesEndingIn(n, option), `${label}: ${option}`).toContain(frame);
      }
    });
  });

  it('exactly one option is the prompt word, and no other is in its look-alike family', () => {
    eachItem((item, _n, label) => {
      const answer = item.sentence[item.blankIndex] as string;
      expect(
        item.options.filter((o) => o === answer),
        label,
      ).toEqual([answer]);
      for (const other of item.options.filter((o) => o !== answer)) {
        expect(lookAlike(bankWord(answer), bankWord(other)), `${label}: ${other}`).toBe(false);
        expect(pictureOf(other), `${label}: ${other}`).not.toBe(item.picture);
      }
    });
  });

  it('a plain fill of the same skill carries no picture', () => {
    const plain = generateItem('en-look-u2-pattern', 'fill-pattern', 2, unit, mulberry32(9));
    expect(plain).not.toHaveProperty('picture');
    expect(plain).not.toHaveProperty('optionPictures');
  });

  it('only a script slot that asks for a picture fill plans one', () => {
    const planner = createScriptedPlanner([
      { skillId: 'en-look-u2-pattern', kind: 'fill-pattern', pictureFill: true },
      { skillId: 'en-look-u2-pattern', kind: 'fill-pattern' },
    ]);
    expect(planner.next(null).pictureFill).toBe(true);
    expect(planner.next(null).pictureFill).toBeUndefined();
  });
});

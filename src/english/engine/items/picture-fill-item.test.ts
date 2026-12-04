import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../../../learning/seeded-rng';
import type { SkillTier } from '../../../learning/skill-tiers';
import { LOOK_PATTERN_SENTENCES } from '../../content/look/look-patterns';
import { lookWordByName } from '../../content/look/look-units';
import { lookAlike } from '../../content/look-wb/look-wb-look-alike-families';
import { lookWbUnitForStage } from '../../content/look-wb/look-wb-units';
import type { EnglishSkillId, FillPatternItem } from '../../english-types';
import { generateItem } from '../item-generators';
import { createScriptedPlanner } from '../scripted-planner';
import { PICTURE_FILL_UNITS } from './picture-fill-item';

const unit = lookWbUnitForStage(3);

function pictureFill(skillId: EnglishSkillId, tier: SkillTier, seed: number): FillPatternItem {
  const item = generateItem(skillId, 'fill-pattern', tier, unit, mulberry32(seed), {
    optionPictures: true,
  });
  if (item.kind !== 'fill-pattern') throw new Error(`unexpected kind ${item.kind}`);
  return item;
}

const bankWord = (word: string): string =>
  lookWordByName(word) ? word : word.replace(/s$/, '').replace(/^feet$/, 'foot');

const TIERS = [1, 2, 3] as const satisfies readonly SkillTier[];
const pictureOf = (word: string): string | undefined =>
  lookWordByName(bankWord(word))?.picture ?? undefined;

describe('picture fill (fill-pattern with a picture beside each option)', () => {
  it('is deterministic per seed', () => {
    expect(pictureFill('en-look-u2-pattern', 2, 9)).toEqual(
      pictureFill('en-look-u2-pattern', 2, 9),
    );
  });

  it('keeps the plain fill shape: a LOOK sentence, its last word blank, 2–3 options', () => {
    for (const n of PICTURE_FILL_UNITS) {
      const skillId = `en-look-u${n}-pattern` as EnglishSkillId;
      const bank = LOOK_PATTERN_SENTENCES[n] ?? [];
      for (const tier of [1, 2, 3] as SkillTier[]) {
        for (let seed = 0; seed < 25; seed++) {
          const item = pictureFill(skillId, tier, seed);
          const source = bank.find((s) => s.words.join(' ') === item.sentence.join(' '));
          expect(source, item.sentence.join(' ')).toBeDefined();
          expect(item.question).toBe(source?.question);
          expect(item.blankIndex).toBe(item.sentence.length - 1);
          expect(item.options).toHaveLength(tier === 1 ? 2 : 3);
          expect(item.options).toContain(item.sentence[item.blankIndex]);
        }
      }
    }
  });

  it('gives every option its own bank picture, none equal and none look-alike', () => {
    for (const n of PICTURE_FILL_UNITS) {
      const skillId = `en-look-u${n}-pattern` as EnglishSkillId;
      for (let seed = 0; seed < 40; seed++) {
        const item = pictureFill(skillId, 3, seed);
        const pictures = item.optionPictures ?? [];
        expect(pictures).toHaveLength(item.options.length);
        expect(new Set(pictures).size).toBe(pictures.length);
        for (const [i, option] of item.options.entries()) {
          expect(pictures[i], option).toBe(lookWordByName(bankWord(option))?.picture);
          for (const other of item.options.slice(i + 1)) {
            expect(lookAlike(bankWord(option), bankWord(other)), `${option}/${other}`).toBe(false);
          }
        }
      }
    }
  });

  it('runs on every LOOK unit but U3 (every job looks alike) and U11 (it shows what is not there)', () => {
    expect(PICTURE_FILL_UNITS).toEqual([1, 2, 4, 5, 6, 7, 8, 9, 10, 12]);
    expect(() => pictureFill('en-look-u3-pattern', 2, 1)).toThrow();
    expect(() => pictureFill('en-look-u11-pattern', 2, 1)).toThrow();
  });

  it('shows the answer as a prompt picture that exactly one option matches', () => {
    for (const n of PICTURE_FILL_UNITS) {
      const skillId = `en-look-u${n}-pattern` as EnglishSkillId;
      for (const tier of TIERS) {
        for (let seed = 0; seed < 200; seed++) {
          const item = pictureFill(skillId, tier, seed);
          const answer = item.sentence[item.blankIndex] as string;
          const label = `${item.sentence.join(' ')} [${item.options.join(', ')}]`;
          expect(item.picture, label).toBe(pictureOf(answer));
          const matching = item.options.filter((o) => pictureOf(o) === item.picture);
          expect(matching, label).toEqual([answer]);
          const others = item.options.filter((o) => o !== answer);
          for (const other of others) {
            expect(lookAlike(bankWord(answer), bankWord(other)), label).toBe(false);
          }
        }
      }
    }
  });

  it('a plain fill of the same skill carries no pictures', () => {
    const plain = generateItem('en-look-u2-pattern', 'fill-pattern', 2, unit, mulberry32(9));
    expect(plain.kind === 'fill-pattern' && plain.optionPictures).toBeUndefined();
    expect(plain.kind === 'fill-pattern' && plain.picture).toBeUndefined();
  });

  it('only a script slot that asks for pictures plans a picture fill', () => {
    const planner = createScriptedPlanner([
      { skillId: 'en-look-u2-pattern', kind: 'fill-pattern', optionPictures: true },
      { skillId: 'en-look-u2-pattern', kind: 'fill-pattern' },
    ]);
    expect(planner.next(null).optionPictures).toBe(true);
    expect(planner.next(null).optionPictures).toBeUndefined();
  });
});

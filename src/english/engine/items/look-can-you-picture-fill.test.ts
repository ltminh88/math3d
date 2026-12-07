import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../../../learning/seeded-rng';
import type { SkillTier } from '../../../learning/skill-tiers';
import { LOOK_PATTERN_QUESTION_SENTENCES } from '../../content/look/look-patterns-questions';
import { lookUnitForSkill, lookWordByName } from '../../content/look/look-units';
import type { EnglishSkillId, FillPatternItem } from '../../english-types';
import { generateItem } from '../item-generators';

const SKILL = 'en-look-u12-pattern-questions' as EnglishSkillId;
const TIERS = [1, 2, 3] as const satisfies readonly SkillTier[];
const SEEDS = 200;

function fill(skillId: EnglishSkillId, tier: SkillTier, seed: number): FillPatternItem {
  const item = generateItem(
    skillId,
    'fill-pattern',
    tier,
    lookUnitForSkill(skillId),
    mulberry32(seed),
  );
  if (item.kind !== 'fill-pattern') throw new Error(`unexpected kind ${item.kind}`);
  return item;
}

function eachItem(check: (item: FillPatternItem, label: string) => void): void {
  for (const tier of TIERS) {
    for (let seed = 0; seed < SEEDS; seed++) check(fill(SKILL, tier, seed), `t${tier} s${seed}`);
  }
}

const pictureOf = (word: string): string | undefined => lookWordByName(word)?.picture ?? undefined;

describe('U12 "Can you ___?" fill shows the pictured verb', () => {
  it('every item pictures its answer, and no wrong option is the pictured verb', () => {
    eachItem((item, label) => {
      const answer = item.sentence[item.blankIndex] as string;
      expect(item.picture, label).toBeDefined();
      expect(item.picture, label).toBe(pictureOf(answer));
      expect(
        item.options.filter((o) => o === answer),
        label,
      ).toEqual([answer]);
      for (const other of item.options.filter((o) => o !== answer)) {
        expect(pictureOf(other), `${label}: ${other}`).toBeDefined();
        expect(pictureOf(other), `${label}: ${other}`).not.toBe(item.picture);
      }
    });
  });

  it('asks only verbs a child can do and a picture can show, answered "Yes, I can."', () => {
    const yesVerbs = (LOOK_PATTERN_QUESTION_SENTENCES[12] ?? [])
      .filter((s) => s.question === 'Yes, I can.')
      .map((s) => s.words[s.words.length - 1]);
    eachItem((item, label) => {
      expect(item.question, label).toBe('Yes, I can.');
      expect(item.options, label).toHaveLength(3);
      for (const option of item.options) {
        expect(yesVerbs, `${label}: ${option}`).toContain(option);
        expect(['fly', 'fish', 'jump'], `${label}: ${option}`).not.toContain(option);
      }
    });
  });

  it('other Look question fills keep no picture', () => {
    for (const n of [1, 8, 11]) {
      const item = fill(`en-look-u${n}-pattern-questions` as EnglishSkillId, 2, 7);
      expect(item).not.toHaveProperty('picture');
    }
  });
});

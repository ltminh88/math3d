// A U8 "can / can't" fill has exactly one true answer: every wrong option makes the sentence
// false for its animal ("A bird can ___" never offers sing next to fly).
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../../../learning/seeded-rng';
import type { SkillTier } from '../../../learning/skill-tiers';
import { LOOK_PATTERN_SENTENCES } from '../../content/look/look-patterns';
import { LOOK_PATTERN_QUESTION_SENTENCES } from '../../content/look/look-patterns-questions';
import {
  LOOK_U8_ANIMAL_ABILITIES,
  lookU8Claim,
  lookU8WrongOption,
} from '../../content/look/look-u8-animal-abilities';
import { lookUnitForStage } from '../../content/look/look-units';
import type { EnglishSkillId } from '../../english-types';
import { generateItem } from '../item-generators';

const BANKS = {
  'en-look-u8-pattern': LOOK_PATTERN_SENTENCES[8] ?? [],
  'en-look-u8-pattern-questions': LOOK_PATTERN_QUESTION_SENTENCES[8] ?? [],
} as const;

describe('U8 fill: one true option', () => {
  it('knows every U8 sentence: its animal, and its own verb on the true side', () => {
    for (const sentence of Object.values(BANKS).flat()) {
      const claim = lookU8Claim(sentence);
      const verb = sentence.words[sentence.words.length - 1] as string;
      const abilities = claim && LOOK_U8_ANIMAL_ABILITIES[claim.animal];
      expect(abilities, sentence.words.join(' ')).toBeDefined();
      if (!claim || !abilities) continue;
      expect((claim.positive ? abilities.can : abilities.cannot).includes(verb)).toBe(true);
    }
  });

  it('reads polarity from both banks', () => {
    expect(lookU8Claim({ words: ['A', 'pig', "can't", 'fly'], question: '' })).toEqual({
      animal: 'pig',
      positive: false,
    });
    expect(lookU8Claim({ words: ['Can', 'a', 'duck', 'swim'], question: 'Yes, it can.' })).toEqual({
      animal: 'duck',
      positive: true,
    });
    expect(lookU8Claim({ words: ['Can', 'a', 'pig', 'fly'], question: "No, it can't." })).toEqual({
      animal: 'pig',
      positive: false,
    });
    expect(lookU8Claim({ words: ["It's", 'a', 'pen'], question: "What's this?" })).toBeUndefined();
  });

  it('never offers a wrong option that is also true (or unclear) for the animal', () => {
    const unit = lookUnitForStage(1);
    const bad = new Set<string>();
    let items = 0;
    for (const [skillId, bank] of Object.entries(BANKS)) {
      for (let seed = 0; seed < 600; seed++) {
        const tier = ((seed % 3) + 1) as SkillTier;
        const item = generateItem(
          skillId as EnglishSkillId,
          'fill-pattern',
          tier,
          unit,
          mulberry32(seed),
        );
        if (item.kind !== 'fill-pattern') throw new Error(`unexpected kind ${item.kind}`);
        items++;
        const sentence = bank.find((s) => s.words.join(' ') === item.sentence.join(' '));
        expect(sentence).toBeDefined();
        if (!sentence) continue;
        const answer = item.sentence[item.blankIndex] as string;
        expect(item.options).toContain(answer);
        expect(item.options.length).toBeGreaterThanOrEqual(2);
        for (const option of item.options) {
          if (option !== answer && !lookU8WrongOption(sentence, option)) {
            bad.add(`${item.sentence.join(' ')} [${item.options.join(', ')}] -> ${option}`);
          }
        }
      }
    }
    expect(items).toBe(1200);
    expect([...bad]).toEqual([]);
  });
});

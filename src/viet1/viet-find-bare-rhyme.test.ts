// Finding a syllable by its rhyme: the right button is never the rhyme asked about
// standing alone, or the question gives its own answer away as it is read out.
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { LongPassage } from './long-passage';
import type { NatureSentence } from './nature-sentence';
import { findInPassage, findInSentence } from './viet-find-in-sentence';
import type { VietItem } from './viet-item';
import { headOf } from './viet-pick';

const NATURE: readonly NatureSentence[] = [
  {
    cards: ['trời', 'yên', 'gió', 'nhẹ'],
    pictures: ['☀️', '🍃'],
    asked: 'gió',
    wrong: ['mưa', 'nắng'],
  },
  { cards: ['bé', 'yêu', 'mẹ', 'nhiều'], pictures: ['👶', '👩'], asked: 'mẹ', wrong: ['bố', 'bà'] },
  {
    cards: ['chim', 'bay', 'trên', 'biển'],
    pictures: ['🐦', '🌊'],
    asked: 'chim',
    wrong: ['cá', 'gà'],
  },
  {
    cards: ['diều', 'bay', 'cao', 'xa'],
    pictures: ['🪁', '☁️'],
    asked: 'diều',
    wrong: ['bóng', 'sách'],
  },
];

const PASSAGES: readonly LongPassage[] = [
  {
    sentences: ['Trời yên, gió nhẹ.', 'Chim bay trên biển.', 'Bé cười vui.'],
    pictures: ['☀️', '🐦'],
  },
  {
    sentences: ['Bé yêu mẹ nhiều.', 'Mẹ kể chuyện hay.', 'Bé ngủ ngon.'],
    pictures: ['👶', '👩'],
  },
  {
    sentences: ['Diều bay cao xa.', 'Gió thổi mát lành.', 'Bạn cười vui.'],
    pictures: ['🪁', '🍃'],
  },
];

const rightButton = (item: VietItem): string => {
  const step = item.steps[0];
  if (step?.kind !== 'choice') throw new Error(`${item.kind} is no choice question`);
  return step.options.find((option) => option.correct)?.id ?? '';
};

const check = (item: VietItem, at: string): void => {
  const rhyme = item.story.params?.rhyme as string;
  const right = rightButton(item);
  expect(right.toLowerCase(), at).not.toBe(rhyme);
  expect(headOf(right.toLowerCase())?.initial, at).not.toBe('');
};

describe('finding a syllable by its rhyme', () => {
  it('never makes the bare rhyme the right button, stages 18, 21 and 24', () => {
    for (const tier of [2, 3] as SkillTier[]) {
      for (let seed = 0; seed < 1500; seed++) {
        check(findInSentence(mulberry32(seed), 18, tier, NATURE), `18:${tier}:${seed}`);
        check(findInPassage(mulberry32(seed), 21, tier, PASSAGES), `21:${tier}:${seed}`);
        check(findInSentence(mulberry32(seed), 24, tier, NATURE), `24:${tier}:${seed} sentence`);
        check(findInPassage(mulberry32(seed), 24, tier, PASSAGES), `24:${tier}:${seed} passage`);
      }
    }
  });
});

// Stage 15, read and write numbers: the words of a number and its digits, both ways. The
// Vietnamese traps live here — mười lăm, hai mươi mốt, hai mươi tư — so those endings come
// often. Wrong buttons swap the digits or move a ten.
import { type Rng, randInt, shuffle } from '../../learning/seeded-rng';
import type { SkillTier } from '../../learning/skill-tiers';
import type { ChoiceOption } from '../../reasoning/reasoning-types';
import { type Grade1Generator, type Grade1Item, NO_PROMPT } from '../grade1-item';
import { numberChoices100, slipsBeside100, wordsParam } from './shared';

const hintsFor = (n: number) =>
  [
    { key: 'lookWordsSlowly' },
    {
      key:
        n >= 11 && n <= 19
          ? 'planTeenWord'
          : n % 10 === 0
            ? 'planRoundTenWord'
            : 'planTensWordFirst',
    },
  ] as const;

/** A number to read: the tricky endings 1, 4, 5 after a ten come half the time. */
function numberToRead(rng: Rng): number {
  const tens = randInt(rng, 1, 9);
  const ones = rng() < 0.5 ? ([1, 4, 5][randInt(rng, 0, 2)] as number) : randInt(rng, 0, 9);
  const n = tens * 10 + ones;
  return n === 10 ? 15 : n;
}

export const readWriteNumbers: Grade1Generator = (rng: Rng, tier: SkillTier): Grade1Item => {
  const n = numberToRead(rng);
  if (tier === 1)
    return {
      skillId: 'g1-read-write-numbers',
      tier,
      story: { key: 'whichNumberReads', params: { words: wordsParam(n) } },
      steps: [{ kind: 'choice', prompt: NO_PROMPT, options: numberChoices100(rng, n) }],
      work: [],
      hints: [hintsFor(n)],
      numbers: `${n}`,
    };
  if (tier === 2) {
    const options: ChoiceOption[] = shuffle(
      rng,
      [n, ...slipsBeside100(n)].map((m) => ({
        id: String(m),
        label: { key: 'wordsOf', params: { words: wordsParam(m) } },
        correct: m === n,
      })),
    );
    return {
      skillId: 'g1-read-write-numbers',
      tier,
      story: { key: 'howReads' },
      steps: [{ kind: 'choice', prompt: NO_PROMPT, options }],
      work: [],
      scene: { kind: 'g1-number-card', n },
      hints: [hintsFor(n)],
      numbers: `${n}`,
    };
  }
  return {
    skillId: 'g1-read-write-numbers',
    tier,
    story: { key: 'writeNumber', params: { words: wordsParam(n) } },
    steps: [{ kind: 'number', prompt: NO_PROMPT, answer: n }],
    work: [],
    hints: [hintsFor(n)],
    numbers: `${n}`,
  };
};

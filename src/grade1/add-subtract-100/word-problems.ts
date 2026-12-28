// Stage 21: real word problems — ages, classmates, pages, garden fruit — each at most
// seventy characters, and no column carries or borrows. Ages stay a child's own size.
import { type Rng, randInt } from '../../learning/seeded-rng';
import type { SkillTier } from '../../learning/skill-tiers';
import { type Grade1Generator, type Grade1Item, NO_PROMPT } from '../grade1-item';
import { addPair, subtractPair } from './shared';

interface Story {
  readonly key: string;
  readonly adding: boolean;
  /** The largest tens digit the first number may carry, so the story stays true to life. */
  readonly tensMax: number;
  readonly bTensMax?: number;
}

const STORIES: readonly Story[] = [
  { key: 'ageOlder', adding: false, tensMax: 1, bTensMax: 0 },
  { key: 'ageTogether', adding: true, tensMax: 1, bTensMax: 1 },
  { key: 'classMore', adding: true, tensMax: 4 },
  { key: 'classAway', adding: false, tensMax: 4 },
  { key: 'pagesRead', adding: false, tensMax: 9 },
  { key: 'pagesMore', adding: true, tensMax: 8 },
  { key: 'gardenPick', adding: false, tensMax: 9 },
  { key: 'gardenMore', adding: true, tensMax: 8 },
];

export const wordProblems100: Grade1Generator = (rng: Rng, tier: SkillTier): Grade1Item => {
  const story = STORIES[randInt(rng, 0, STORIES.length - 1)] as Story;
  const [a, b] = story.adding
    ? addPair(rng, story.tensMax, story.bTensMax)
    : subtractPair(rng, story.tensMax, story.bTensMax);
  return {
    skillId: 'g1-word-problems-100',
    tier,
    story: { key: story.key, params: { a, b } },
    steps: [{ kind: 'number', prompt: NO_PROMPT, answer: story.adding ? a + b : a - b }],
    work: [],
    hints: [
      [
        { key: 'lookTwoNumbers' },
        { key: story.adding ? 'planMoreMeansAdd' : 'planLeftMeansSubtract' },
      ],
    ],
    numbers: `${a}${story.adding ? '+' : '−'}${b}`,
  };
};

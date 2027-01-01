// The eight questions of a reading stage: two texts, four questions in a row about each. A text is
// long, so nothing is duller than meeting one again: those a child has not met, or met longest
// ago, come first, and none of the run before comes at all.
import { skillKey } from '../learning/fact-key';
import { mergeAvoid } from '../learning/last-run-items';
import { type Rng, shuffle } from '../learning/seeded-rng';
import { type SkillTier, skillTierOf } from '../learning/skill-tiers';
import type { LevelLearning } from '../levels/shared/level-types';
import type { ReasoningRoundPlan } from '../levels/shared/reasoning-round-slot';
import { itemFingerprint } from '../practice/item-fingerprint';
import { readingItem } from './reading-question';
import type { ReadingQuestion, ReadingText } from './reading-text';
import { viet3SkillId } from './viet3-stages';

const TEXTS = 2;
const QUESTIONS = 4;
/** How many of the four stand in the text itself, by the step the child has reached. */
const PLAIN: Readonly<Record<SkillTier, number>> = { 1: 3, 2: 2, 3: 1 };
const STEPS: readonly SkillTier[] = [1, 2, 3];

export function planReadingRun(
  { stats, rng, lastRun }: LevelLearning,
  stage: number,
  texts: readonly ReadingText[],
): ReasoningRoundPlan[] {
  const skillId = viet3SkillId(stage);
  const factKey = skillKey(skillId);
  const stat = stats()[factKey];
  const tier = skillTierOf(stat);
  const met = mergeAvoid(stat?.seen ?? [], lastRun?.previous ?? [], []);
  /** The same question at another step is the same to the child, and so it is with its answers in
      another order: those are no part of a fingerprint. */
  const metAt = (text: ReadingText) => (question: ReadingQuestion) =>
    Math.max(
      ...STEPS.map((step) =>
        met.indexOf(itemFingerprint(readingItem(() => 0, stage, step, text, question))),
      ),
    );
  const textMetAt = (text: ReadingText): number =>
    Math.max(...[...text.plain, ...text.deep].map(metAt(text)));
  const four = (text: ReadingText): ReadingQuestion[] => {
    const some = (questions: readonly ReadingQuestion[], count: number) => {
      const chosen = metLongestAgo(rng, questions, metAt(text)).slice(0, count);
      // In the order of the table, which is the order of the text.
      return questions.filter((question) => chosen.includes(question));
    };
    return [...some(text.plain, PLAIN[tier]), ...some(text.deep, QUESTIONS - PLAIN[tier])];
  };
  return metLongestAgo(rng, texts, textMetAt)
    .slice(0, TEXTS)
    .flatMap((text) =>
      four(text).map((question, at) => ({
        skillId,
        tier,
        factKey,
        item: { ...readingItem(rng, stage, tier, text, question), opensText: at === 0 },
      })),
    );
}

/** What was never met comes first, then what was met longest ago; chance decides among equals. */
function metLongestAgo<T>(rng: Rng, all: readonly T[], metAt: (one: T) => number): T[] {
  return shuffle(rng, all)
    .map((one) => ({ one, at: metAt(one) }))
    .sort((a, b) => a.at - b.at)
    .map(({ one }) => one);
}

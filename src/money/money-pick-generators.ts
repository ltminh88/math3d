// Money pick-notes generator (split from money-generators.ts, M2 — no behavior change).
import { pick, shuffle } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { type FormOption, pickForm } from '../practice/item-form-picker';
import { pickName, ref } from '../reasoning/reasoning-distractors';
import {
  LETTERS,
  letterOptions,
  moneySceneItem,
  multiPickStep,
  notesScene,
} from './money-distractors';
import { DENOMINATIONS } from './money-ranges';
import type { MoneyGenerator } from './money-scene-types';
import { formatMoney } from './money-strings';

/** Notes shown per tier (answer notes + distractors), and the answer size range. */
const PICK_SHOWN: Record<SkillTier, number> = { 1: 3, 2: 4, 3: 5 };

/** True when exactly one subset of `notes` sums to `target` and it has `size` notes. */
function uniqueMinimal(notes: readonly number[], target: number, size: number): boolean {
  let min = Number.POSITIVE_INFINITY;
  let count = 0;
  for (let mask = 1; mask < 1 << notes.length; mask++) {
    let s = 0;
    let n = 0;
    for (let i = 0; i < notes.length; i++) {
      if (mask & (1 << i)) {
        s += notes[i] as number;
        n++;
      }
    }
    if (s !== target) continue;
    if (n < min) {
      min = n;
      count = 1;
    } else if (n === min) {
      count++;
    }
  }
  return min === size && count === 1;
}

/** M2: a second situation — the same notes, picked to pay for one thing bought. */
const PICK_FORMS: readonly FormOption<'plain' | 'buy'>[] = [
  { form: 'plain', minTier: 1 },
  { form: 'buy', minTier: 1 },
];

export const moneyPickNotes: MoneyGenerator = (rng, tier) => {
  const form = pickForm(rng, tier, PICK_FORMS);
  const shown = PICK_SHOWN[tier];
  const answerSize = tier === 1 ? 2 : (pick(rng, tier === 2 ? [2, 3] : [2, 3, 4]) as number);
  // Answer notes: distinct denominations, so a value identifies its card unambiguously.
  const answerPool = shuffle(rng, [50000, 20000, 10000, 5000, 2000, 1000]);
  const answer = answerPool.slice(0, answerSize);
  const target = answer.reduce((a, b) => a + b, 0);
  // Distractors: denominations outside the answer, re-rolled until the minimal set is
  // unique (brute-forced here; the test oracle re-checks independently).
  const distractorPool = DENOMINATIONS.filter((d) => !answer.includes(d) && d <= 50000);
  let notes: number[] = [];
  for (let attempt = 0; attempt < 50; attempt++) {
    const distractors = shuffle(rng, distractorPool).slice(0, shown - answerSize);
    const candidate = shuffle(rng, [...answer, ...distractors]);
    if (uniqueMinimal(candidate, target, answerSize)) {
      notes = candidate;
      break;
    }
  }
  if (notes.length === 0) {
    // Fallback: fill to `shown` notes without the uniqueness check (the sweep re-checks;
    // the 50 attempts above make this near-impossible to reach).
    const distractors = shuffle(rng, distractorPool).slice(0, shown - answerSize);
    notes = shuffle(rng, [...answer, ...distractors]);
  }
  const answerSet = new Set(answer);
  const sceneNotes = notes.map((value, i) => ({ value, label: LETTERS[i] as string }));
  const options = letterOptions(notes.map((v) => ({ correct: answerSet.has(v) })));
  const step = multiPickStep(
    ref(tier === 3 ? 'askPickFewest' : 'askPick', { target: formatMoney(target) }),
    options,
  );
  const story =
    form === 'buy'
      ? ref('pickStoryBuy', { name: pickName(rng), target: formatMoney(target) })
      : ref('pickStory');
  return moneySceneItem('money-pick-notes', tier, story, [step], notesScene(sceneNotes), [target]);
};

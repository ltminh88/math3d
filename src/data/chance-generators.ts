// Chance generators (phase 15): a bag of marbles and a die. The verdict (chắc chắn /
// có thể / không thể) is built into the construction — the test re-derives it by
// enumerating every possible draw/face from the scene, independently.
import { pick, randInt, shuffle } from '../learning/seeded-rng';
import { ref } from '../reasoning/reasoning-distractors';
import type { PromptRef } from '../reasoning/reasoning-types';
import { chanceBag, chanceStep } from './chance-bag-generators';
import { type ChanceVerdict, dataSceneItem, diceScene } from './data-distractors';
import type { DataGenerator } from './data-scene-types';

/** A die: one face (T1), two views (T2), covered faces (T3) — a covered face can still come up. */
export const chanceDice: DataGenerator = (rng, tier) => {
  const up = randInt(rng, 1, 6);
  if (tier === 1) {
    const face = rng() < 0.5 ? randInt(rng, 1, 6) : pick(rng, [0, 7]);
    const verdict: ChanceVerdict = face >= 1 && face <= 6 ? 'possible' : 'impossible';
    const step = chanceStep(rng, ref('diceEventFace', { face }), verdict);
    return dataSceneItem('chance-dice', tier, ref('diceStory'), [step], diceScene(up), [
      verdict === 'possible' ? 1 : 0,
    ]);
  }
  const other = pick(
    rng,
    [1, 2, 3, 4, 5, 6].filter((f) => f !== up),
  );
  if (tier === 2) {
    const branch = randInt(rng, 1, 3);
    let prompt: PromptRef;
    let verdict: ChanceVerdict;
    let satisfying: number;
    if (branch === 1) {
      prompt = ref('diceEventAll');
      verdict = 'certain';
      satisfying = 6;
    } else {
      const face = branch === 2 ? randInt(rng, 1, 6) : pick(rng, [0, 7]);
      prompt = ref('diceEventFace', { face });
      verdict = face >= 1 && face <= 6 ? 'possible' : 'impossible';
      satisfying = verdict === 'possible' ? 1 : 0;
    }
    const step = chanceStep(rng, prompt, verdict);
    return dataSceneItem('chance-dice', tier, ref('diceStory'), [step], diceScene(up, other), [
      satisfying,
    ]);
  }
  // T3: two faces are covered over — asking about one of them is still "possible".
  const hidden = shuffle(
    rng,
    [1, 2, 3, 4, 5, 6].filter((f) => f !== up && f !== other),
  ).slice(0, 2);
  const branch = randInt(rng, 1, 4);
  let prompt: PromptRef;
  let verdict: ChanceVerdict;
  let satisfying: number;
  if (branch === 1) {
    prompt = ref('diceEventAll');
    verdict = 'certain';
    satisfying = 6;
  } else if (branch <= 3) {
    const face = hidden[randInt(rng, 0, 1)] as number;
    prompt = ref('diceEventFace', { face });
    verdict = 'possible';
    satisfying = 1;
  } else {
    const face = pick(rng, [0, 7]);
    prompt = ref('diceEventFace', { face });
    verdict = 'impossible';
    satisfying = 0;
  }
  const step = chanceStep(rng, prompt, verdict);
  return dataSceneItem(
    'chance-dice',
    tier,
    ref('diceStory'),
    [step],
    diceScene(up, other, hidden),
    [satisfying],
  );
};

export const chanceGenerators: Readonly<Record<string, DataGenerator>> = Object.freeze({
  'chance-bag': chanceBag,
  'chance-dice': chanceDice,
});

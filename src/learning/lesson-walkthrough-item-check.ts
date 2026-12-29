// One planned item, checked the way the real run loop plays it: table facts
// through the daily quiz builder, skill items drawn fresh and put through
// their own answer oracle. Used by the perfect-player walkthrough in
// lesson-walkthrough.ts; failure lines come back as strings, empty = ok.

import { drawFreshItem } from '../practice/fresh-item-draw';
import { itemFingerprint } from '../practice/item-fingerprint';
import { dialogRenderable, type itemForSkill } from '../practice/item-for-skill';
import { buildDailyQuestion } from '../quiz/daily-question';
import { expectedTableAnswer } from '../quiz/table-question-forms';
import {
  type BuildSyllableAnswer,
  isStepAnswerCorrect,
  playableSteps,
} from '../reasoning/reasoning-step-answers';
import type { ClockSetting } from '../time/clock-setter';
import { type FactKey, isSkillKey, parseKey } from './fact-key';
import { newFactStat } from './leitner-box';
import type { Stats } from './lesson-walkthrough-types';
import { rememberSeen } from './recent-items';
import type { mulberry32 } from './seeded-rng';
import { skillTierOf } from './skill-tiers';

/** The correct answer for one playable step, as the step kit would submit it. */
function correctAnswerOf(step: ReturnType<typeof playableSteps>[number]): {
  answer:
    | number
    | string
    | readonly string[]
    | readonly number[]
    | boolean
    | ClockSetting
    | BuildSyllableAnswer;
  problem?: string;
} {
  switch (step.kind) {
    case 'number':
      return Number.isFinite(step.answer)
        ? { answer: step.answer }
        : { answer: step.answer, problem: `number step with non-finite answer ${step.answer}` };
    case 'choice': {
      const right = step.options.filter((o) => o.correct);
      if (right.length === 0) return { answer: '', problem: 'choice step with no correct option' };
      return { answer: (right[0] as { id: string }).id };
    }
    case 'multi': {
      const right = step.options.filter((o) => o.correct);
      if (right.length === 0) return { answer: [], problem: 'multi step with no correct option' };
      return { answer: right.map((o) => o.id) };
    }
    case 'verdict':
      return typeof step.answer === 'boolean'
        ? { answer: step.answer }
        : { answer: false, problem: 'verdict step with non-boolean answer' };
    case 'order':
      return { answer: [...step.answer] };
    case 'match':
      return { answer: [...step.pairs] };
    case 'set-clock':
      return { answer: { h: step.h, m: step.m } };
    case 'build-syllable':
      return { answer: { initial: step.initial, rhyme: step.rhyme, tone: step.tone } };
  }
}

/** Checks one planned item the way the run loop plays it; returns failure lines (empty = ok). */
export function checkItem(
  key: FactKey,
  stats: Stats,
  rng: ReturnType<typeof mulberry32>,
): string[] {
  const failures: string[] = [];
  if (!isSkillKey(key)) {
    try {
      const q = buildDailyQuestion(key, stats[key], rng);
      if (q.options.length !== 3)
        failures.push(`${key}: quiz has ${q.options.length} options, want 3`);
      const values = q.options.map((o) => o.value);
      if (new Set(values).size !== values.length)
        failures.push(`${key}: quiz options repeat a value (${values.join(',')})`);
      if (!values.includes(q.answer))
        failures.push(`${key}: quiz answer ${q.answer} is not among options (${values.join(',')})`);
      if (typeof q.answer !== 'number' || !Number.isFinite(q.answer))
        failures.push(`${key}: quiz answer is not a finite number`);
      if (q.form === undefined) failures.push(`${key}: table question has no form (R188)`);
      else if (q.answer !== expectedTableAnswer(q))
        failures.push(
          `${key}: form ${q.form} asks for ${expectedTableAnswer(q)}, got answer ${q.answer}`,
        );
      if (q.c === undefined) failures.push(`${key}: table question has no triple number c`);
    } catch (e) {
      failures.push(`${key}: buildDailyQuestion threw: ${(e as Error).message}`);
    }
    return failures;
  }
  const parsed = parseKey(key);
  const id = parsed?.op === 'skill' ? parsed.id : '';
  const box = stats[key]?.box ?? 1;
  let item: ReturnType<typeof itemForSkill>;
  try {
    // Draws fresh the way the run does (Phase 3): the candidate avoids the
    // skill's `seen` list, and the shown item is recorded into it — exactly
    // what the session recorder does after an answered item — so the next
    // run in the walk draws fresh too. `seen` survives `applyAttempt`
    // (it spreads the stat), and it never affects planning or stars.
    item = drawFreshItem(id, rng, skillTierOf({ box }), stats[key]?.seen ?? []);
  } catch (e) {
    return [`${key}: itemForSkill threw: ${(e as Error).message}`];
  }
  stats[key] = rememberSeen(stats[key] ?? newFactStat(), itemFingerprint(item));
  if (!dialogRenderable(item))
    failures.push(`${key}: item does not render (scene ${item.scene?.kind} has no renderer)`);
  const steps = playableSteps(item);
  if (steps.length === 0) failures.push(`${key}: item has no playable steps`);
  for (const [i, step] of steps.entries()) {
    const { answer, problem } = correctAnswerOf(step);
    if (problem) failures.push(`${key} step ${i}: ${problem}`);
    else if (!isStepAnswerCorrect(step, answer))
      failures.push(`${key} step ${i} (${step.kind}): the oracle rejects its own correct answer`);
  }
  return failures;
}

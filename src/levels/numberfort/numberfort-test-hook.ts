// Test builds only (`vite build --mode test`): `window.__numberfort` lets e2e specs read the
// running round (skill, what the current step expects) and the hint rung. Installed from the
// scene behind `import.meta.env.MODE === 'test'`, removed when the level exits.

import { skillKey } from '../../learning/fact-key';
import { playableSteps } from '../../reasoning/reasoning-step-answers';
import type { ReasoningStep } from '../../reasoning/reasoning-types';
import {
  installLevelSweepHook,
  sweepRng,
  sweepStats,
  sweepSteps,
} from '../shared/level-sweep-test-hook';
import { levelSkillItem, type ReasoningRoundPlan } from '../shared/reasoning-round-slot';
import type { NumberfortRoundController } from './numberfort-round-controller';
import { NUMBERFORT_STAGE_SKILLS } from './numberfort-stage-plan';

/** What the current step expects, in the terms a spec taps: a number, a button index, ids. */
export type NumberfortExpected =
  | { kind: 'number'; answer: number }
  | { kind: 'choice'; index: number }
  | { kind: 'multi'; ids: string[]; all: string[] }
  | { kind: 'verdict'; answer: boolean }
  | { kind: 'set-clock'; h: number; m: number }
  | { kind: 'build-syllable'; initial: string; rhyme: string; tone: string }
  | { kind: 'order'; answer: number[] }
  | { kind: 'match'; pairs: number[] };

export interface NumberfortTestHook {
  state(): {
    round: number;
    total: number;
    done: boolean;
    skillId: string | null;
    stepIndex: number;
    expected: NumberfortExpected | null;
    hintRung: number;
  };
  skills(): string[];
}

declare global {
  interface Window {
    __numberfort?: NumberfortTestHook;
  }
}

function expectedOf(step: ReasoningStep | undefined): NumberfortExpected | null {
  if (!step) return null;
  if (step.kind === 'number') return { kind: 'number', answer: step.answer };
  if (step.kind === 'verdict') return { kind: 'verdict', answer: step.answer };
  if (step.kind === 'choice')
    return { kind: 'choice', index: step.options.findIndex((o) => o.correct) };
  if (step.kind === 'set-clock') return { kind: 'set-clock', h: step.h, m: step.m };
  if (step.kind === 'build-syllable')
    return { kind: 'build-syllable', initial: step.initial, rhyme: step.rhyme, tone: step.tone };
  if (step.kind === 'order') return { kind: 'order', answer: [...step.answer] };
  if (step.kind === 'match') return { kind: 'match', pairs: [...step.pairs] };
  return {
    kind: 'multi',
    ids: step.options.filter((o) => o.correct).map((o) => o.id),
    all: step.options.map((o) => o.id),
  };
}

export function installNumberfortTestHook(controller: NumberfortRoundController): () => void {
  window.__numberfort = {
    state: () => {
      const plan = controller.plan;
      const flow = controller.roundFlow;
      const step = plan ? playableSteps(plan.item)[controller.currentStep()] : undefined;
      return {
        round: controller.round,
        total: controller.total,
        done: controller.done,
        skillId: plan?.skillId ?? null,
        stepIndex: controller.currentStep(),
        expected: flow?.done ? null : expectedOf(step),
        hintRung: flow?.hint.rung ?? 0,
      };
    },
    skills: () => controller.plans.map((r) => r.skillId),
  };
  const removeSweep = installLevelSweepHook({
    level: 'numberfort',
    skills: [...new Set(Object.values(NUMBERFORT_STAGE_SKILLS).flat())],
    present(skillId, seed, tier) {
      const item = levelSkillItem(
        skillId,
        sweepRng(seed),
        tier,
        sweepStats(skillId, tier),
        new Set(),
      );
      const plan: ReasoningRoundPlan = { skillId, tier, factKey: skillKey(skillId), item };
      (controller.plans as ReasoningRoundPlan[])[0] = plan;
      (controller as unknown as { index: number }).index = 0;
      controller.startRound();
      return sweepSteps(item);
    },
  });
  return () => {
    removeSweep();
    delete window.__numberfort;
  };
}

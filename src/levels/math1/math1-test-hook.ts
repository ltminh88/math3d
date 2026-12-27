// Test builds only: `window.__math1` tells a browser spec what the question on the panel expects,
// and `window.__levelSweep` puts a chosen question there. Removed when the level exits.
import { GRADE1_ENTRIES } from '../../grade1/grade1-skill-entries';
import { skillKey } from '../../learning/fact-key';
import type { NumberfortRoundController } from '../numberfort/numberfort-round-controller';
import {
  installLevelSweepHook,
  type SweepStep,
  sweepRng,
  sweepStats,
  sweepSteps,
} from '../shared/level-sweep-test-hook';
import { levelSkillItem, type ReasoningRoundPlan } from '../shared/reasoning-round-slot';

export interface Math1TestHook {
  state(): {
    round: number;
    total: number;
    done: boolean;
    skillId: string | null;
    /** What each step of the question on the panel expects, and which one is asked now. */
    steps: SweepStep[];
    stepIndex: number;
    answered: boolean;
    hintRung: number;
  };
}

declare global {
  interface Window {
    __math1?: Math1TestHook;
  }
}

export function installMath1TestHook(controller: NumberfortRoundController): () => void {
  window.__math1 = {
    state: () => ({
      round: controller.round,
      total: controller.total,
      done: controller.done,
      skillId: controller.plan?.skillId ?? null,
      steps: controller.plan ? sweepSteps(controller.plan.item) : [],
      stepIndex: controller.currentStep(),
      answered: controller.roundFlow?.done ?? false,
      hintRung: controller.roundFlow?.hint.rung ?? 0,
    }),
  };
  const removeSweep = installLevelSweepHook({
    level: 'math1',
    skills: GRADE1_ENTRIES.map(({ id }) => id),
    present(skillId, seed, tier) {
      const stats = sweepStats(skillId, tier);
      const item = levelSkillItem(skillId, sweepRng(seed), tier, stats, new Set());
      const plan: ReasoningRoundPlan = { skillId, tier, factKey: skillKey(skillId), item };
      (controller.plans as ReasoningRoundPlan[])[0] = plan;
      (controller as unknown as { index: number }).index = 0;
      controller.startRound();
      return sweepSteps(item);
    },
  });
  return () => {
    removeSweep();
    delete window.__math1;
  };
}

// Test builds only: `window.__math1` tells a browser spec what the question on the panel expects,
// and `window.__levelSweep` puts a chosen question there. Removed when the level exits.
import type { Grade1Item } from '../../grade1/grade1-item';
import { GRADE1_ENTRIES } from '../../grade1/grade1-skill-entries';
import { skillKey } from '../../learning/fact-key';
import type { Rng } from '../../learning/seeded-rng';
import type { SkillTier } from '../../learning/skill-tiers';
import type { PracticeItem } from '../../practice/practice-scene';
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
  /**
   * Puts a question on the panel that no skill asks yet: a prompt whose key is in no table shows
   * the key itself. So a spec can see every kind of answer at every size.
   */
  show(item: Grade1Item): void;
}

declare global {
  interface Window {
    __math1?: Math1TestHook;
    __viet1?: Math1TestHook;
    __viet3?: Math1TestHook;
  }
}

export interface StageTestHookOptions {
  readonly windowKey: '__math1' | '__viet1' | '__viet3';
  readonly level: string;
  readonly skills: readonly string[];
  /** Draws a question of a skill that otherwise only a whole run can draw. */
  readonly draw?: (skillId: string, rng: Rng, tier: SkillTier) => PracticeItem | undefined;
}

export function installStageTestHook(
  controller: NumberfortRoundController,
  options: StageTestHookOptions,
): () => void {
  const put = (plan: ReasoningRoundPlan): void => {
    (controller.plans as ReasoningRoundPlan[])[0] = plan;
    (controller as unknown as { index: number }).index = 0;
    controller.startRound();
  };
  window[options.windowKey] = {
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
    show: (item) => {
      const { skillId, tier } = item;
      put({ skillId, tier, factKey: skillKey(skillId), item });
    },
  };
  const removeSweep = installLevelSweepHook({
    level: options.level,
    skills: options.skills,
    present(skillId, seed, tier) {
      const stats = sweepStats(skillId, tier);
      const item =
        options.draw?.(skillId, sweepRng(seed), tier) ??
        levelSkillItem(skillId, sweepRng(seed), tier, stats, new Set());
      put({ skillId, tier, factKey: skillKey(skillId), item });
      return sweepSteps(item);
    },
  });
  return () => {
    removeSweep();
    delete window[options.windowKey];
  };
}

export function installMath1TestHook(controller: NumberfortRoundController): () => void {
  return installStageTestHook(controller, {
    windowKey: '__math1',
    level: 'math1',
    skills: GRADE1_ENTRIES.map(({ id }) => id),
  });
}

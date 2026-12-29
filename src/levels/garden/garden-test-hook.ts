// Test builds only (`vite build --mode test`): `window.__garden` lets e2e specs read the running
// round (kind, skill, tier, what the current step expects) and the 3D replies. Installed from the
// scene behind `import.meta.env.MODE === 'test'`, removed when the level exits.
import { skillKey } from '../../learning/fact-key';
import {
  installLevelSweepHook,
  sweepRng,
  sweepStats,
  sweepSteps,
} from '../shared/level-sweep-test-hook';
import { levelSkillItem } from '../shared/reasoning-round-slot';
import { GARDEN_ADD_SUB_SKILLS } from './garden-add-sub-slots';
import type { PromptRenderer } from './garden-prompt-render';
import type { GardenRoundController, GardenViews } from './garden-round-controller';
import type { GardenRoundFlow } from './garden-round-flow';
import {
  buildGardenItem,
  GARDEN_SKILLS,
  type GardenKind,
  type GardenRound,
  gardenKindOf,
} from './garden-round-plan';

export interface GardenTestState {
  round: number;
  total: number;
  done: boolean;
  kind: GardenKind | null;
  skillId: string | null;
  tier: number | null;
  stepIndex: number;
  steps: number;
  /** null once the round is answered. */
  step:
    | 'number'
    | 'choice'
    | 'multi'
    | 'verdict'
    | 'set-clock'
    | 'order'
    | 'match'
    | 'build-syllable'
    | null;
  /** Number steps: the number; choice steps: the rendered label of the right card. */
  expected: number | string | null;
  choices: string[];
  hintRung: number;
  bloomed: number;
  sprouted: number;
  balanceLevel: boolean;
}

export interface GardenTestHook {
  state(): GardenTestState;
  kinds(): string[];
  factKeys(): string[];
}

declare global {
  interface Window {
    __garden?: GardenTestHook;
  }
}

export function installGardenTestHook(
  flow: GardenRoundFlow,
  views: GardenViews,
  render: PromptRenderer,
  controller?: GardenRoundController,
): () => void {
  window.__garden = {
    state: () => {
      const round = flow.round;
      const step = flow.step;
      let expected: number | string | null = null;
      let choices: string[] = [];
      if (step?.kind === 'number') expected = step.answer;
      if (step?.kind === 'choice') {
        choices = step.options.map((o) => render(o.label));
        const right = step.options.find((o) => o.correct);
        expected = right ? render(right.label) : null;
      }
      return {
        round: flow.index,
        total: flow.rounds.length,
        done: flow.done,
        kind: round?.kind ?? null,
        skillId: round?.skillId ?? null,
        tier: round?.item.tier ?? null,
        stepIndex: flow.stepIndex,
        steps: flow.steps.length,
        step: step?.kind ?? null,
        expected,
        choices,
        hintRung: flow.hint.rung,
        bloomed: views.row.bloomed,
        sprouted: views.bags.sprouted,
        balanceLevel: views.balance.isLevel,
      };
    },
    kinds: () => flow.rounds.map((r) => r.kind),
    factKeys: () => flow.rounds.map((r) => r.factKey),
  };
  // The states sweep: present any garden skill (the eight, plus the add/sub slot
  // pool) as round 0 through the controller.
  const removeSweep = controller
    ? installLevelSweepHook({
        level: 'garden',
        skills: [...GARDEN_SKILLS, ...GARDEN_ADD_SUB_SKILLS],
        present(skillId, seed, tier) {
          const rng = sweepRng(seed);
          const addSub = GARDEN_ADD_SUB_SKILLS.includes(skillId);
          const item = addSub
            ? levelSkillItem(skillId, rng, tier, sweepStats(skillId, tier), new Set())
            : buildGardenItem(skillId, rng, tier);
          const round: GardenRound = {
            kind: addSub ? 'addsub' : gardenKindOf(skillId),
            skillId,
            factKey: skillKey(skillId),
            item,
          };
          (flow.rounds as GardenRound[])[0] = round;
          flow.index = -1;
          flow.roundComplete = true;
          flow.next();
          controller.startRound();
          return sweepSteps(item);
        },
      })
    : () => {};
  return () => {
    removeSweep();
    delete window.__garden;
  };
}

// Test builds only (`vite build --mode test`): `window.__workshop` lets e2e specs read the running
// order (station, skill, the answers its remaining steps expect, hint rung, board progress) and
// the plan of the run. Installed from the scene behind `import.meta.env.MODE === 'test'`, removed
// when the level exits.
import { renderMeasurementPrompt } from '../../measurement/measurement-strings';
import { playableSteps } from '../../reasoning/reasoning-step-answers';
import {
  installLevelSweepHook,
  sweepRng,
  sweepStats,
  sweepSteps,
} from '../shared/level-sweep-test-hook';
import type { WorkshopRoundController } from './workshop-round-controller';
import { planWorkshopRounds, rectOf, type WorkshopRound } from './workshop-round-plan';
import { STATION_OF } from './workshop-stations';

/** What a step expects; choices by their index in the card (keys 1-4) and label. */
export type WorkshopPlannedStep =
  | { kind: 'number'; answer: number }
  | { kind: 'choice'; index: number; label: string; wrongIndex: number }
  | { kind: 'multi'; indexes: number[] }
  | { kind: 'verdict'; answer: boolean }
  | { kind: 'set-clock'; h: number; m: number }
  | { kind: 'build-syllable'; initial: string; rhyme: string; tone: string }
  | { kind: 'order'; tiles: string[]; answer: number[] }
  | { kind: 'match'; left: string[]; right: string[]; pairs: number[] };

export interface WorkshopTestHook {
  state(): {
    round: number;
    total: number;
    done: boolean;
    roundComplete: boolean;
    station: string | null;
    skillId: string | null;
    tier: number | null;
    tiling: boolean;
    stepIndex: number;
    steps: WorkshopPlannedStep[];
    hintRung: number;
    tilesPlaced: number;
    sidesWalked: number[];
  };
  plan(): { skillId: string; station: string; tier: number; rect: [number, number] | null }[];
}

declare global {
  interface Window {
    __workshop?: WorkshopTestHook;
  }
}

export function installWorkshopTestHook(c: WorkshopRoundController): () => void {
  const flow = c.flow;
  window.__workshop = {
    state: () => {
      const round = flow.round;
      const steps = round ? playableSteps(round.item) : [];
      return {
        round: flow.index,
        total: flow.rounds.length,
        done: flow.done,
        roundComplete: flow.roundComplete,
        station: round?.station ?? null,
        skillId: round?.skillId ?? null,
        tier: round?.tier ?? null,
        tiling: round?.tiling ?? false,
        stepIndex: flow.stepIndex,
        steps: steps.map((step): WorkshopPlannedStep => {
          if (step.kind === 'number') return { kind: 'number', answer: step.answer };
          if (step.kind === 'verdict') return { kind: 'verdict', answer: step.answer };
          if (step.kind === 'set-clock') return { kind: 'set-clock', h: step.h, m: step.m };
          if (step.kind === 'build-syllable')
            return {
              kind: 'build-syllable',
              initial: step.initial,
              rhyme: step.rhyme,
              tone: step.tone,
            };
          if (step.kind === 'order')
            return {
              kind: 'order',
              tiles: step.tiles.map((t) => renderMeasurementPrompt(t)),
              answer: [...step.answer],
            };
          if (step.kind === 'match')
            return {
              kind: 'match',
              left: step.left.map((t) => renderMeasurementPrompt(t)),
              right: step.right.map((o) => renderMeasurementPrompt(o.label)),
              pairs: [...step.pairs],
            };
          const right = step.options.flatMap((o, i) => (o.correct ? [i] : []));
          if (step.kind === 'multi') return { kind: 'multi', indexes: right };
          const index = right[0] ?? 0;
          const option = step.options[index];
          return {
            kind: 'choice',
            index,
            label: option ? renderMeasurementPrompt(option.label) : '',
            wrongIndex: step.options.findIndex((o) => !o.correct),
          };
        }),
        hintRung: flow.hintRung,
        tilesPlaced: c.board?.tiles?.placed() ?? 0,
        sidesWalked: [...(c.board?.fence?.walk.walked ?? [])],
      };
    },
    plan: () =>
      flow.rounds.map((r) => ({
        skillId: r.skillId,
        station: r.station,
        tier: r.tier,
        rect: rectOf(r.item),
      })),
  };
  const removeSweep = installLevelSweepHook({
    level: 'workshop',
    skills: Object.keys(STATION_OF),
    present(skillId, seed, tier) {
      const round = planWorkshopRounds(
        [skillId],
        sweepStats(skillId, tier),
        sweepRng(seed),
      )[0] as WorkshopRound;
      (flow.rounds as WorkshopRound[])[0] = round;
      flow.index = -1;
      flow.next();
      c.startRound();
      return sweepSteps(round.item);
    },
  });
  return () => {
    removeSweep();
    delete window.__workshop;
  };
}

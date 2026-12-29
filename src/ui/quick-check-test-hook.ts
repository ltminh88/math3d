// Test builds only: `window.__quickCheck` tells e2e specs which probe is on
// screen and what the current item's steps expect, so a spec can solve it by
// taps. Installed by the quick-check run behind `import.meta.env.MODE ===
// 'test'`, removed with it. Mirrors daily-test-hook.ts.
import { wordsForSkill } from '../practice/words-for-skill';
import { playableSteps } from '../reasoning/reasoning-step-answers';
import type { DailyPlannedStep } from './daily-test-hook';
import type { QuickCheckRunState } from './quick-check-run';

export interface QuickCheckTestHook {
  state(): {
    index: number;
    total: number;
    probeId: string;
    skillId: string;
    bug: string;
    retry: boolean;
  };
  steps(): DailyPlannedStep[] | null;
}

declare global {
  interface Window {
    __quickCheck?: QuickCheckTestHook;
  }
}

export function installQuickCheckTestHook(getRun: () => QuickCheckRunState | null): void {
  window.__quickCheck = {
    state: () => {
      const r = getRun();
      const item = r?.currentItem;
      return {
        index: (r?.walk.shown ?? 0) - 1,
        total: 12,
        probeId: item?.probe.id ?? '',
        skillId: item?.probe.skill ?? '',
        bug: item?.probe.bug ?? '',
        retry: item?.retry ?? false,
      };
    },
    steps: () => {
      const r = getRun();
      if (!r?.plan) return null;
      const render = wordsForSkill(r.plan.skillId);
      return playableSteps(r.plan.item).map((step): DailyPlannedStep => {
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
            tiles: step.tiles.map((t) => render(t)),
            answer: [...step.answer],
          };
        if (step.kind === 'match')
          return {
            kind: 'match',
            left: step.left.map((t) => render(t)),
            right: step.right.map((o) => render(o.label)),
            pairs: [...step.pairs],
          };
        const right = step.options.filter((o) => o.correct);
        if (step.kind === 'multi') return { kind: 'multi', ids: right.map((o) => o.id) };
        return { kind: 'choice', label: right.map((o) => render(o.label)).join(', ') };
      });
    },
  };
}

export function removeQuickCheckTestHook(): void {
  delete window.__quickCheck;
}

// The windows and the longest real question of each kind, for the practice box size spec.
import type { Page } from '@playwright/test';
import { mulberry32 } from '../../src/learning/seeded-rng';
import { viet3ItemForStage } from '../../src/viet3/viet3-generators';
import { GRADE3_NAME, openAs } from './two-profiles-stand-in';

export const SIZES = [
  [1194, 810],
  [1024, 744],
  [834, 1170],
  [744, 1109],
  [704, 786],
  [375, 667],
  [390, 797],
  [360, 592],
  [740, 360],
  [844, 390],
  [667, 375],
] as const;

/** One of every kind a stage asks, at both steps, the longest of many draws each. */
export function questions(stages: readonly number[] = [2, 3, 4, 6]): [string, number, number][] {
  const byKind = new Map<string, { length: number; question: [string, number, number] }>();
  for (const stage of stages)
    for (const tier of [1, 2] as const)
      for (let seed = 1; seed <= 400; seed++) {
        const item = viet3ItemForStage(stage, mulberry32(seed), tier);
        const length = JSON.stringify(item).length;
        const held = byKind.get(item.kind);
        if (!held || length > held.length)
          byKind.set(item.kind, { length, question: [`viet3-stage${stage}`, seed, tier] });
      }
  const drawn = [...byKind.values()].map(({ question }) => question);
  // The two order questions that used to scroll and cover a button.
  return stages.includes(3)
    ? drawn.concat([
        ['viet3-stage3', 168, 2],
        ['viet3-stage3', 173, 2],
      ])
    : drawn;
}

export async function open(page: Page, language: 'vi' | 'en'): Promise<void> {
  await page.addInitScript((lang) => {
    Object.assign(globalThis, { __VIET3_READY__: true });
    localStorage.setItem('math3d.settings', JSON.stringify({ lang }));
  }, language);
  await openAs(page, GRADE3_NAME);
}

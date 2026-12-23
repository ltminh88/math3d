// What a child would see go wrong with the questions of the six levels that ask through a step
// card, on a phone held sideways. The questions are put through the level's own controller, all of
// them and in every state (asked, each hint, a wrong answer under the last hint, done), because
// the ones that do not fit are seldom the first ones a run draws.
import type { Page } from '@playwright/test';
import { startPlaying } from './island-run-play-helpers';
import { expect } from './legacy-live-save-fixtures';
import {
  measurePanelInPage,
  type SweepRecord,
  sweepSkillLevelInPage,
} from './level-states-sweep-drive';

export const STEP_CARD_LEVELS = ['garden', 'cave', 'market', 'numberfort', 'valley', 'workshop'];

/** Column sums and boards of tiles are as tall as their numbers make them: other specs hold them. */
const TALL_BY_NATURE =
  /^(?:add-sub-column|(?:add|sub)-[45]digit|meas-area-(?:count|equal)) |^meas-area-(?:square|rect) t1 /;

/**
 * With a hint and a remark open, one more line than on a phone may wrap on the two smallest
 * frames: Linux rounds the width of every letter, and English words are longer. Four whole
 * sentences to choose from never fit in English.
 */
const ONE_MORE_LINE: Record<number, number> = { 667: 28, 740: 12 };
const LONG_IN_ENGLISH = /^choose-all-correct /;

/** Below this the numbers in a picture are smaller than 8 px. */
const PICTURE_LEAST = 72;

function faultsOf(state: SweepRecord, room: number): string[] {
  const found: string[] = [];
  if (state.scrollY > room || state.scrollX > 1)
    found.push(`${state.scrollY}/${state.scrollX} px out of sight`);
  if (state.overlaps) found.push(`parts on top of each other (${state.sample})`);
  if (state.clipped || state.covered) found.push(`cut or covered (${state.sample})`);
  if (state.smallButtons) found.push(`button under 44 px (${state.sample})`);
  if (state.pic && state.pic < PICTURE_LEAST) found.push(`picture ${state.pic} px high`);
  if (state.pic && state.brokenAnswers)
    found.push(`${state.brokenAnswers} long answers broken in two`);
  return found;
}

export async function openLevel(page: Page, level: string, lang: string): Promise<void> {
  await page.addInitScript(
    (l) => localStorage.setItem('math3d.settings', JSON.stringify({ lang: l })),
    lang,
  );
  await startPlaying(page);
  await page.evaluate(
    (done) => window.__game?.seedProgress({ bridgeComplete: true, completedLevels: done }),
    ['field', 'forest', 'city', 'tower', ...STEP_CARD_LEVELS],
  );
  await page.evaluate((l) => window.__game?.enterLevel(l as never), level);
  await expect(page.locator(`.${level}-panel`)).toBeVisible();
}

/** One line for each fault of the open level's questions, with the question and its state. */
export async function panelFaults(
  page: Page,
  level: string,
  lang: string,
  frames: readonly { width: number; height: number }[],
): Promise<string[]> {
  const wrong: string[] = [];
  for (const frame of frames) {
    await page.setViewportSize(frame);
    const states = await page.evaluate(sweepSkillLevelInPage, {
      level,
      tiers: [1, 2, 3],
      seeds: [1],
      measureSource: measurePanelInPage.toString(),
    });
    const held = states.filter(
      ({ label }) =>
        !TALL_BY_NATURE.test(`${label} `) && !(lang === 'en' && LONG_IN_ENGLISH.test(label)),
    );
    expect(held.length, 'states looked at').toBeGreaterThan(100);
    for (const state of held)
      for (const fault of faultsOf(state, ONE_MORE_LINE[frame.width] ?? 1))
        wrong.push(`${frame.width}x${frame.height} ${state.label} ${state.state}: ${fault}`);
  }
  return wrong;
}

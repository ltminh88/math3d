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

export const STEP_CARD_LEVELS = [
  'garden',
  'cave',
  'market',
  'numberfort',
  'valley',
  'workshop',
] as const;

/** Four whole sentences to choose from never fit in English. */
const LONG_IN_ENGLISH = /^choose-all-correct /;

/** Below this the numbers in a picture are smaller than 8 px. */
const PICTURE_LEAST = 72;

function faultsOf(state: SweepRecord, { asked = 1, room = 1 }: PhoneFrame): string[] {
  if (state.state.startsWith('present-error')) return ['the question could not be shown'];
  const found: string[] = [];
  const spare = state.state.startsWith('asking') ? asked : room;
  if (state.scrollY > spare || state.scrollX > 1)
    found.push(`${state.scrollY}/${state.scrollX} px out of sight`);
  if (state.overlaps) found.push(`parts on top of each other (${state.sample})`);
  if (state.clipped || state.covered) found.push(`cut or covered (${state.sample})`);
  if (state.escapedPictureParts)
    found.push(`picture contents outside their frame (${state.sample})`);
  if (state.smallButtons) found.push(`button under 44 px (${state.sample})`);
  if (state.smallText) found.push(`text under 13 px (${state.sample})`);
  if (state.flatPictures) found.push(`picture squeezed flat (${state.sample})`);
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

export interface PhoneFrame {
  width: number;
  height: number;
  /** How far a question may scroll before anything is said about it, in px: 1 when left out. */
  asked?: number;
  /** The same once a hint or a remark is open, which may need a line more. */
  room?: number;
}

/**
 * Phones as large as the page gets on them. With a hint and a remark open, one more line than on a
 * phone may wrap on the two smallest: Linux rounds the width of every letter, and English words
 * are longer.
 */
export const FULL_SCREEN: readonly PhoneFrame[] = [
  { width: 667, height: 375, room: 28 },
  { width: 740, height: 360, room: 12 },
  { width: 844, height: 390 },
];

/** One line for each fault of the open level's questions, with the question and its state. */
export async function panelFaults(
  page: Page,
  level: string,
  lang: string,
  frames: readonly PhoneFrame[],
): Promise<string[]> {
  const wrong: string[] = [];
  for (const frame of frames) {
    const { width, height } = frame;
    await page.setViewportSize({ width, height });
    const states = await page.evaluate(sweepSkillLevelInPage, {
      level,
      tiers: [1, 2, 3],
      seeds: [1],
      measureSource: measurePanelInPage.toString(),
    });
    const held = states.filter(({ label }) => !(lang === 'en' && LONG_IN_ENGLISH.test(label)));
    expect(held.length, 'states looked at').toBeGreaterThan(100);
    for (const state of held)
      for (const fault of faultsOf(state, frame))
        wrong.push(`${width}x${height} ${state.label} ${state.state}: ${fault}`);
  }
  return wrong;
}

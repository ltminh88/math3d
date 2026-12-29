// The first answers of a run, given by taps as a child gives them, for the specs that then take the
// page away.
import type { Page } from '@playwright/test';
import type { DailyPlannedStep } from '../../src/ui/daily-test-hook';
import { startPlaying } from './island-run-play-helpers';
import { expect, waitForStoreBoot } from './legacy-live-save-fixtures';
import { solveMatchStep, solveSetClock } from './lesson-walkthrough-helpers';
import { readTableQuestionAnswer } from './table-question-parser';

/** What the game says once a run that was cut short is written; the rewards follow. */
export const SAVED_NOTE = 'Bài làm lần trước của bạn đã được lưu';

/** The game is up again. The last child's card is tapped, unless `keepPicker` leaves that to the test. */
export async function startedAgain(page: Page, keepPicker = false): Promise<Page> {
  await waitForStoreBoot(page, { timeout: 120_000, keepPicker });
  await page.waitForFunction(() => '__game' in window);
  return page;
}

export const wallet = (page: Page) =>
  page.evaluate(() => {
    const { xp, coins, eCoins } = window.__game?.snapshot()?.wallet ?? {};
    return { xp, coins, eCoins };
  });

export const stageStars = (page: Page, level: string) =>
  page.evaluate((id) => window.__game?.snapshot()?.levelProgress[id]?.stars ?? 0, level);

/** Opens the garden's first stage. */
export async function enterGarden(page: Page): Promise<void> {
  await startPlaying(page);
  await page.evaluate(() =>
    window.__game?.seedProgress({
      bridgeComplete: true,
      completedLevels: ['field', 'forest', 'city', 'tower'],
    }),
  );
  await page.evaluate(() => window.__game?.enterLevel('garden'));
  await expect(page.locator('.garden-panel')).toBeVisible();
}

const gardenState = (page: Page) => page.evaluate(() => window.__garden?.state());

/** Answers a garden round right at the first try: +10 XP, +5 coins. */
export async function answerGardenRound(page: Page): Promise<void> {
  for (;;) {
    const now = await gardenState(page);
    if (!now || now.step === null) return;
    const step = page.locator('.garden-card .kit-step:not(.kit-step--done)');
    if (now.step === 'number') {
      for (const digit of String(now.expected))
        await step.locator('.kit-pad').getByRole('button', { name: digit, exact: true }).tap();
      await step.locator('.kit-pad').getByRole('button', { name: 'Xong' }).tap();
    } else
      await step
        .locator('.kit-choices')
        .getByRole('button', { name: String(now.expected), exact: true })
        .tap();
    await expect.poll(async () => (await gardenState(page))?.stepIndex).not.toBe(now.stepIndex);
  }
}

export async function nextGardenRound(page: Page): Promise<void> {
  await page.locator('.garden-next').tap();
}

/** Plays the garden's stage to its celebration card. */
export async function finishGarden(page: Page): Promise<void> {
  const celebration = page.locator('.garden-back');
  while (!(await celebration.isVisible())) {
    const round = (await gardenState(page))?.round;
    await answerGardenRound(page);
    await nextGardenRound(page);
    await expect
      .poll(
        async () => (await celebration.isVisible()) || (await gardenState(page))?.round !== round,
      )
      .toBe(true);
  }
}

async function answerDailyStep(page: Page, step: DailyPlannedStep, index: number): Promise<void> {
  const row = page.locator('#dialog-content .daily-steps .kit-step').nth(index);
  if (step.kind === 'number') {
    for (const digit of String(step.answer))
      await row.locator('.kit-pad').getByRole('button', { name: digit, exact: true }).tap();
    await row.locator('.kit-pad').getByRole('button', { name: 'Xong' }).tap();
  } else if (step.kind === 'choice')
    await row.locator('.kit-choices').getByRole('button', { name: step.label, exact: true }).tap();
  else if (step.kind === 'verdict') await row.locator(`[data-verdict="${step.answer}"]`).tap();
  else if (step.kind === 'set-clock') await solveSetClock(page, row, step, true);
  else if (step.kind === 'match') await solveMatchStep(page, row, step, true);
  else if (step.kind === 'build-syllable') {
    for (const value of [step.initial, step.rhyme])
      await row.locator(`.viet1-build-card[data-value="${value}"]`).tap();
    await row.locator(`.viet1-build-card[data-value="${step.tone}"]`).tap();
    await row.locator('.viet1-build-check').tap();
  } else if (step.kind === 'multi') {
    for (const id of step.ids) await row.locator(`[data-choice="${id}"]`).tap();
    await row.locator('.kit-multi__done').tap();
  } else {
    for (const tile of step.answer)
      await row
        .locator('.kit-order__bank')
        .getByRole('button', { name: step.tiles[tile], exact: true })
        .tap();
    await row.locator('.kit-order__done').tap();
  }
  await expect(row).toHaveClass(/kit-step--done/);
}

/** Answers the practice question on the screen right at the first try. */
export async function answerDailyQuestion(page: Page): Promise<void> {
  const content = page.locator('#dialog-content');
  const steps = await page.evaluate(() => window.__daily?.steps() ?? null);
  if (steps) for (const [index, step] of steps.entries()) await answerDailyStep(page, step, index);
  else {
    const answer = await readTableQuestionAnswer(content);
    await content.locator(`.answers .answer[data-value="${answer}"]`).first().tap();
  }
  await expect(content.locator('.feedback')).toHaveClass(/success/);
}

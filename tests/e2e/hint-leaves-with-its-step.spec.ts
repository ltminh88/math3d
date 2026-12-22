// A hint speaks of one step ("This step: 4 × 5 = ?"). It used to stay open over the next step,
// and once all three hints were used the button was dead there too. Checked in both places that
// play a step card with a hint button of their own: the challenge closing a level, and the
// practice dialog.
import { type Locator, test } from '@playwright/test';
import { skillsOfLesson } from '../../src/learning/kntt-lesson-index';
import { expect, SLOW_TEST_MS, waitDialogSettled } from './legacy-live-save-fixtures';
import { boot, openPicker } from './lesson-walkthrough-helpers';
import {
  answerChallengeStep,
  type ChallengeStep,
  openChallengeRound,
} from './open-challenge-round';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _ }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'the hint logic is the same on every screen');
});

/** Uses up the hints on step 1, solves it, then asks again on step 2. */
async function expectHintPerStep(
  root: Locator,
  steps: ChallengeStep[],
  button: Locator,
  area: Locator,
): Promise<void> {
  expect(steps).toHaveLength(2);
  for (let rung = 0; rung < 3; rung++) await button.tap();
  await expect(button).toBeDisabled();
  const first = (await area.textContent()) ?? '';
  expect(first).not.toBe('');
  await answerChallengeStep(root.locator('.kit-step').first(), steps[0] as ChallengeStep);
  await expect(area).toBeHidden();
  await expect(button).toBeEnabled();
  await button.tap();
  await expect(area).toBeVisible();
  await expect(area).not.toHaveText(first);
  await expect(button).toBeDisabled();
}

test('the challenge closing a level: each step has its own hint', async ({ page }) => {
  const steps = await openChallengeRound(page, 'field');
  const round = page.locator('.reasoning-round');
  await expectHintPerStep(
    round,
    steps,
    round.locator('.reasoning-round__hint'),
    round.locator('.reasoning-round__hint-area'),
  );
});

test('the practice dialog: each step has its own hint', async ({ page }) => {
  const lesson = 24;
  const target = 'sk:wp-times-then-add';
  await boot(page);
  const seed = (keys: string[]) =>
    page.evaluate(
      (record) => window.__game?.seedFactStats(record),
      Object.fromEntries(keys.map((key) => [key, { box: 5 }])),
    );
  // Among equal boxes a lesson opens on the skill unseen longest: the target goes in first.
  await seed([target]);
  await page.waitForTimeout(400);
  await seed(skillsOfLesson(lesson).filter((key) => key !== target));
  await openPicker(page, true);
  const row = page.locator(`button.lesson-row[data-lesson="${lesson}"]`);
  await row.evaluate((el) => {
    (el.closest('details') as HTMLDetailsElement).open = true;
  });
  await row.scrollIntoViewIfNeeded();
  await row.tap();
  const dialog = page.locator('#dialog-content');
  await expect(dialog).toContainText(`Bài ${lesson} ·`);
  await waitDialogSettled(page);
  expect(await page.evaluate(() => window.__lesson?.state()?.skillId)).toBe(target.slice(3));
  const steps = (await page.evaluate(() => window.__lesson?.steps())) as ChallengeStep[];
  await expectHintPerStep(
    dialog,
    steps,
    dialog.locator('.daily-hint'),
    dialog.locator('.daily-hint-area'),
  );
});

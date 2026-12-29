// The grade-1 term practice test from under the maths blocks: ten questions,
// no hint, a wrong first try scores nothing for that question, the result
// names the missed area and its review button opens the stepped-back stage
// while that stage is still locked. The wallet never moves.
import { type Page, test } from '@playwright/test';
import type { LessonPlannedStep } from '../../src/ui/lesson-test-hook';
import { expect, SLOW_TEST_MS, waitDialogSettled } from './legacy-live-save-fixtures';
import { solveMatchStep } from './lesson-walkthrough-helpers';
import { wallet } from './play-part-of-a-run';
import { giveTheDeviceAVoice } from './spoken-questions';
import {
  expectEnglishHomeOnly,
  GRADE1_NAME,
  openAs,
  type Press,
  presser,
} from './two-profiles-stand-in';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(
    info.project.name !== 'desktop-chromium' && info.project.name !== 'tablet-portrait',
    'desktop and tablet portrait carry this walk',
  );
});

async function answerStep(
  page: Page,
  press: Press,
  touch: boolean,
  step: LessonPlannedStep,
  index: number,
) {
  const row = page.locator('#dialog-content .daily-steps .kit-step').nth(index);
  if (step.kind === 'number') {
    for (const digit of String(step.answer))
      await press(row.locator('.kit-pad').getByRole('button', { name: digit, exact: true }));
    await press(row.locator('.kit-pad').getByRole('button', { name: 'Xong' }));
  } else if (step.kind === 'choice')
    await press(row.locator('.kit-choices').getByRole('button', { name: step.label, exact: true }));
  else if (step.kind === 'match') await solveMatchStep(page, row, step, touch);
  else if (step.kind === 'order') {
    for (const tile of step.answer)
      await press(row.locator(`.kit-order__tile[data-tile="${tile}"]`));
    await press(row.locator('.kit-order__done'));
  } else throw new Error(`grade-1 term test asks a ${step.kind} step`);
  await expect(row).toHaveClass(/kit-step--done/);
}

test('the younger child takes the term test under the maths blocks', async ({ page }, info) => {
  const press: Press = presser(info);
  await giveTheDeviceAVoice(page, true);
  await openAs(page, GRADE1_NAME);
  await expectEnglishHomeOnly(page);
  // No test button on the English page.
  await expect(page.locator('.english-home-term-test')).toBeHidden();
  await press(page.getByRole('button', { name: 'Toán', exact: true }));
  const entry = page.locator('.english-home-term-test');
  await expect(entry).toBeVisible();
  await expect(entry).toContainText('Thi thử cuối học kì 1');
  await expect(entry).toContainText('10 câu · đúng ngay lần đầu được 1 điểm · không gợi ý');
  const entryBox = await entry.boundingBox();
  expect(entryBox?.height ?? 0).toBeGreaterThanOrEqual(44);

  const walletBefore = await wallet(page);
  await entry.scrollIntoViewIfNeeded();
  await press(entry);
  await waitDialogSettled(page);
  await page.waitForFunction(() => '__lesson' in window);
  const content = page.locator('#dialog-content');
  await expect(content.locator('.kit-question-speaker')).toBeVisible();
  await expect(content.locator('.daily-hint')).toBeHidden();

  const missedSkills: string[] = [];
  for (let i = 0; i < 10; i++) {
    await expect.poll(async () => page.evaluate(() => window.__lesson?.state().index)).toBe(i);
    const state = await page.evaluate(() => window.__lesson?.state());
    expect(state?.total).toBe(10);
    const steps = await page.evaluate(() => window.__lesson?.steps() ?? null);
    if (!steps) throw new Error(`no steps at question ${i}`);
    if (i === 0) {
      // Wrong first, then right: this question scores nothing.
      missedSkills.push(state?.skillId ?? '');
      const first = steps[0];
      if (first?.kind !== 'choice') throw new Error(`question 1 asks a ${first?.kind} step`);
      const choices = content
        .locator('.daily-steps .kit-step')
        .first()
        .locator('.kit-choices button');
      const labels = await choices.allTextContents();
      const wrong = labels.findIndex((label) => label.trim() !== first.label);
      if (wrong < 0) throw new Error('no wrong choice on question 1');
      await press(choices.nth(wrong));
      await expect(content.locator('.feedback')).not.toHaveClass(/success/);
    }
    for (const [index, step] of steps.entries())
      await answerStep(page, press, info.project.use.hasTouch === true, step, index);
    await expect(content.locator('.feedback')).toHaveClass(/success/);
    await press(content.locator('.daily-next'));
  }

  // Result: 9/10, ten areas, one review button for the missed counting area.
  // No stars yet, so its stage steps back to stage 1 of block 1.
  await expect(content.locator('.term-test-score')).toHaveText('Điểm của bạn: 9/10');
  await expect(content.locator('.term-test-area')).toHaveCount(10);
  await expect(content.locator('.term-test-area.is-review')).toHaveCount(1);
  await expect(content.locator('.term-test-area.is-review')).toContainText('Đếm');
  const review = content.locator('.term-test-review');
  await expect(review).toHaveCount(1);
  await expect(review).toHaveText('Ôn lại: Đếm (Chặng 1)');
  expect(missedSkills[0]).toMatch(/^g1-count-to-(5|10)$/);
  expect(await wallet(page)).toEqual(walletBefore);

  // Review closes the result box, then opens that stage for real: a tap on
  // the first question's answer in the stage must land.
  await press(review);
  await expect(page.locator('.level-layer .numberfort-card')).toBeVisible();
  await expect(page.locator('#dialog')).not.toHaveJSProperty('open', true);
  const stageState = await page.evaluate(() => window.__math1?.state());
  const stageStep = stageState?.steps[stageState.stepIndex];
  if (stageStep?.kind !== 'choice') throw new Error(`stage 1 asks a ${stageStep?.kind} question`);
  await press(page.locator('.numberfort-card .kit-choices button').nth(stageStep.index));
  await expect
    .poll(async () => (await page.evaluate(() => window.__math1?.state()))?.answered)
    .toBe(true);
});

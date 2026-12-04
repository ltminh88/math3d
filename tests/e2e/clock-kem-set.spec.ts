// Toán P6: one "kém" set-clock item in B66, played by taps only ("Đặt đồng hồ chỉ
// 8 giờ kém 15 phút." → the child sets 7:45 with the +/− buttons and taps "Xong").
// Runs on desktop-chromium (touch enabled for this spec) + tablet-portrait.
// Seeding: time-set-clock at box 3 (tier 2, where kem-set is one of two forms), the
// other B66 skills at box 4, so the planner puts the set-clock item first. The form is
// drawn from the run seed, which mixes in the lesson's total attempts: when the first
// item is the plain form, the spec goes back to the picker and re-seeds (each seeding
// adds attempts, so the next run draws a new item).
import { type Page, test } from '@playwright/test';
import { skillsOfLesson } from '../../src/learning/kntt-lesson-index';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { backToPicker, boot, openPicker, setClockViaButtons } from './lesson-walkthrough-helpers';

test.use({ locale: 'vi-VN', hasTouch: true });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });

const MAX_TRIES = 16;

async function seedB66(page: Page): Promise<void> {
  const stats: Record<string, { box: number; attempts: number; correct: number }> = {};
  for (const k of skillsOfLesson(66)) stats[k] = { box: 4, attempts: 1, correct: 1 };
  stats['sk:time-set-clock'] = { box: 3, attempts: 1, correct: 1 };
  await page.evaluate((s) => window.__game?.seedFactStats(s), stats);
}

async function openB66(page: Page): Promise<void> {
  const details = page.locator('details.lesson-topic[data-topic="13"]');
  if (!(await details.evaluate((el) => (el as HTMLDetailsElement).open))) {
    await details.locator('summary').tap();
    await expect(details).toHaveAttribute('open', '');
  }
  await page.locator('button.lesson-row[data-lesson="66"]').tap();
  await expect(page.locator('#dialog-content')).toContainText('Bài 66 ·');
}

/** The first B66 item's set-clock target when it is a "kém" item, else null. */
async function kemTarget(page: Page): Promise<{ h: number; m: number } | null> {
  const state = await page.evaluate(() => window.__lesson?.state() ?? null);
  expect(state?.skillId, 'first B66 item is the set-clock skill').toBe('time-set-clock');
  const step = (await page.evaluate(() => window.__lesson?.steps() ?? null))?.[0];
  if (step?.kind !== 'set-clock') throw new Error('first B66 step is not set-clock');
  const prompt = page.locator('#dialog-content .daily-steps .kit-step').nth(0);
  await expect(prompt).toContainText('Đặt đồng hồ chỉ');
  const kem = (await prompt.textContent())?.includes('giờ kém') ?? false;
  return kem ? { h: step.h, m: step.m } : null;
}

test('B66 kém set-clock: "H giờ kém k phút" set by taps, Xong finishes the step', async ({
  page,
}, info) => {
  test.skip(
    info.project.name !== 'desktop-chromium' && info.project.name !== 'tablet-portrait',
    'kém set-clock runs on desktop-chromium + tablet-portrait',
  );
  await boot(page);
  await seedB66(page);
  await openPicker(page, true);
  let target: { h: number; m: number } | null = null;
  for (let i = 0; i < MAX_TRIES && !target; i++) {
    await openB66(page);
    target = await kemTarget(page);
    if (!target) {
      await backToPicker(page, true);
      await seedB66(page);
    }
  }
  if (!target) throw new Error(`no kém set-clock item in ${MAX_TRIES} runs`);
  const row = page.locator('#dialog-content .daily-steps .kit-step').nth(0);
  const hour = (target.h % 12) + 1;
  await expect(row).toContainText(`Đặt đồng hồ chỉ ${hour} giờ kém ${60 - target.m} phút.`);
  await setClockViaButtons(page, row, target, true);
  await row.locator('.kit-clock-setter__done').tap();
  await expect(row).toHaveClass(/kit-step--done/);
});

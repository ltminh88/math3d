// Toán P6: one "kém" set-clock item in B66, played by taps only ("Đặt đồng hồ chỉ
// 8 giờ kém 15 phút." → the child sets 7:45 with the +/− buttons and taps "Xong").
// Runs on desktop-chromium (touch enabled for this spec) + tablet-portrait.
// Seeding: time-set-clock at box 3 (tier 2, where kem-set is one of two forms), the
// other B66 skills at box 4, so the planner puts the set-clock item first. The run
// seed is (lesson, profile id, total attempts on the lesson's skills): the profile id
// made at boot is pinned and the set-clock attempts are fixed, so the first item is
// always the same one, a "kém" item.
import { type Page, test } from '@playwright/test';
import { skillsOfLesson } from '../../src/learning/kntt-lesson-index';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { boot, openPicker, setClockViaButtons } from './lesson-walkthrough-helpers';

test.use({ locale: 'vi-VN', hasTouch: true });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });

const PINNED_PROFILE_UUID = '00000000-0000-4000-8000-000000000066';
/** Set-clock attempts that make the pinned profile's first B66 item a "kém" one
 * (measured 2026-12-04 over attempts 1..6: only 4 drew kem-set). A form-table, planner
 * or rng change moves it, and the test then fails on the plain prompt instead of
 * passing by luck. */
const SET_CLOCK_ATTEMPTS = 4;

/** Pins the profile id created at boot; later randomUUID calls (batch ids) stay real. */
async function pinProfileUuid(page: Page): Promise<void> {
  await page.addInitScript((uuid: string) => {
    const orig = Crypto.prototype.randomUUID;
    let pinned: string | undefined = uuid;
    Object.defineProperty(Crypto.prototype, 'randomUUID', {
      value: function (this: Crypto) {
        const id = pinned ?? orig.call(this);
        pinned = undefined;
        return id;
      },
      configurable: true,
    });
  }, PINNED_PROFILE_UUID);
}

async function seedB66(page: Page): Promise<void> {
  const stats: Record<string, { box: number; attempts: number; correct: number }> = {};
  for (const k of skillsOfLesson(66)) stats[k] = { box: 4, attempts: 1, correct: 1 };
  stats['sk:time-set-clock'] = {
    box: 3,
    attempts: SET_CLOCK_ATTEMPTS,
    correct: SET_CLOCK_ATTEMPTS,
  };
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

test('B66 kém set-clock: "H giờ kém k phút" set by taps, Xong finishes the step', async ({
  page,
}, info) => {
  test.skip(
    info.project.name !== 'desktop-chromium' && info.project.name !== 'tablet-portrait',
    'kém set-clock runs on desktop-chromium + tablet-portrait',
  );
  await pinProfileUuid(page);
  await boot(page);
  await seedB66(page);
  await openPicker(page, true);
  await openB66(page);
  const state = await page.evaluate(() => window.__lesson?.state() ?? null);
  expect(state?.skillId, 'first B66 item is the set-clock skill').toBe('time-set-clock');
  const step = (await page.evaluate(() => window.__lesson?.steps() ?? null))?.[0];
  if (step?.kind !== 'set-clock') throw new Error('first B66 step is not set-clock');
  const target = { h: step.h, m: step.m };
  const row = page.locator('#dialog-content .daily-steps .kit-step').nth(0);
  const hour = (target.h % 12) + 1;
  await expect(row).toContainText(`Đặt đồng hồ chỉ ${hour} giờ kém ${60 - target.m} phút.`);
  await setClockViaButtons(page, row, target, true);
  await row.locator('.kit-clock-setter__done').tap();
  await expect(row).toHaveClass(/kit-step--done/);
});

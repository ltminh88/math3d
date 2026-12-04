// LOOK workbook true/false: a two-round workbook script (test seam `startWorkbookScript`) plays
// one round right and one round wrong. A wrong tap gets the gentle line, the second wrong tap
// shows the answer. Both rounds record under `en-lwb-true-false`. The two buttons are at least
// 80 px and stay on screen at 360 px wide. Input goes only through `presser` (tap on touch).
import { type Locator, type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitForStoreBoot } from './legacy-live-save-fixtures';
import { presser } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });

const SLOTS = [
  { skillId: 'en-lwb-true-false', kind: 'true-false' },
  { skillId: 'en-lwb-true-false', kind: 'true-false' },
] as const;

const currentValue = (page: Page) =>
  page.evaluate(() => {
    const expected = window.__game?.island.currentAnswer();
    return expected?.kind === 'true-false' ? expected.value : null;
  });

const button = (page: Page, value: boolean): Locator =>
  page.locator(`.english-tf-choice[data-tf="${value}"]`);

async function expectBigButtons(page: Page): Promise<void> {
  const width = page.viewportSize()?.width ?? 0;
  for (const value of [true, false]) {
    const box = await button(page, value).boundingBox();
    if (!box) throw new Error('true-false button not laid out');
    expect(box.width).toBeGreaterThanOrEqual(80);
    expect(box.height).toBeGreaterThanOrEqual(80);
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(width);
  }
  await expect(button(page, true)).toContainText('✓');
  await expect(button(page, true)).toContainText('Đúng');
  await expect(button(page, false)).toContainText('✗');
  await expect(button(page, false)).toContainText('Sai');
}

test('true-false: one right answer, one wrong answer revealed after two misses', async ({
  page,
}, info) => {
  const press = presser(info);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window);
  await press(page.locator('#play'));
  await expect(page.locator('body')).toHaveClass(/playing/);

  await page.evaluate((slots) => window.__game?.island.startWorkbookScript(slots, 11), SLOTS);
  await expect(page.locator('.english-widget[data-kind="true-false"]')).toBeVisible();
  expect(await page.evaluate(() => window.__game?.island.state()?.skillId)).toBe(
    'en-lwb-true-false',
  );
  const pictures = await page.locator('.english-tf-pictures > *').count();
  expect(pictures).toBeGreaterThanOrEqual(1);
  expect(pictures).toBeLessThanOrEqual(4);
  await expect(page.locator('.english-tf-sentence')).toHaveText(/\S+ \S+/);
  await expectBigButtons(page);

  const right = await currentValue(page);
  if (right === null) throw new Error('no true-false answer');
  await press(button(page, right));
  await expect(page.locator('.english-feedback')).toHaveText('Đúng rồi! Giỏi lắm.');
  await expect(button(page, right)).toHaveClass(/correct/);
  await press(page.locator('.english-next'));
  await expect.poll(() => page.evaluate(() => window.__game?.island.state()?.round)).toBe(2);

  const answer = await currentValue(page);
  if (answer === null) throw new Error('no true-false answer');
  await press(button(page, !answer));
  await expect(page.locator('.english-feedback')).toHaveText(
    'Chưa đúng rồi. Bạn nhìn kĩ hình, đọc lại câu rồi thử lại nhé.',
  );
  await expect(page.locator('.english-next')).toBeHidden();
  await press(button(page, !answer));
  await expect(page.locator('.english-feedback')).toHaveText(
    'Hết 2 lần thử rồi, bạn xem đáp án đúng nhé.',
  );
  await expect(button(page, answer)).toHaveClass(/correct/);
  await expect(button(page, answer)).toBeDisabled();

  await page.setViewportSize({ width: 360, height: 740 });
  await expectBigButtons(page);

  await press(page.locator('.english-next'));
  await expect(page.locator('.english-test-summary')).toHaveText('Bạn đúng 1/2 câu.');
  const stat = () =>
    page.evaluate(() => window.__game?.snapshot()?.factStats['sk:en-lwb-true-false']);
  await expect.poll(async () => (await stat())?.correct).toBe(1);
  expect((await stat())?.attempts).toBeGreaterThanOrEqual(2);
  expect((await stat())?.errs).toHaveLength(2);
  expect(errors).toEqual([]);
});

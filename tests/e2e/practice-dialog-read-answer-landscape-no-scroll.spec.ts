// The read-and-answer item in "Luyện tập hôm nay" must fit landscape
// phone frames whole in every state: once answered, the gloss line
// under the choices sat below the item area and the child had to
// scroll to read it. Only the one skill is seeded, so the day plans
// exactly this item. Measured asking, after a wrong tap with both
// hint rungs open, and answered, at the four landscape phone frames.
import { type Page, test } from '@playwright/test';
import {
  expect,
  SLOW_TEST_MS,
  waitDialogSettled,
  waitForStoreBoot,
} from './legacy-live-save-fixtures';
import { pinProfileUuid } from './pin-profile-uuid';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });

const FRAMES = [
  { width: 740, height: 360 },
  { width: 667, height: 375 },
  { width: 844, height: 390 },
  { width: 915, height: 412 },
] as const;
const HOME = FRAMES[3];

async function checkFrames(page: Page, state: string, failures: string[]): Promise<void> {
  for (const frame of FRAMES) {
    await page.setViewportSize(frame);
    const m = await page.evaluate(async () => {
      await document.fonts.ready;
      await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
      const content = document.getElementById('dialog-content') as HTMLElement;
      const frame = content.getBoundingClientRect();
      const buttons = [...content.querySelectorAll('button')].filter((b) => {
        const r = b.getBoundingClientRect();
        return r.width > 0 && r.height > 0;
      });
      const small = buttons.filter((b) => {
        const r = b.getBoundingClientRect();
        const floor = /\p{Extended_Pictographic}/u.test(b.textContent ?? '') ? 45 : 44;
        return r.width < floor || r.height < floor;
      }).length;
      const tinyText = [...content.querySelectorAll('p, span, button')]
        .filter((el) => (el.textContent ?? '').trim().length > 0)
        .filter((el) => {
          const r = el.getBoundingClientRect();
          return (
            r.width > 0 && r.height > 0 && Number.parseFloat(getComputedStyle(el).fontSize) < 13
          );
        }).length;
      const steps = content.querySelector('.daily-steps') as HTMLElement;
      const stepsFrame = steps.getBoundingClientRect();
      const cut = [
        ...content.querySelectorAll('.english-gloss, .feedback, .daily-footer, .daily-next'),
      ]
        .map((el) => el.getBoundingClientRect())
        .filter(
          (r) =>
            r.height > 0 &&
            (r.top < frame.top - 1 ||
              r.bottom > frame.bottom + 1 ||
              r.left < frame.left - 1 ||
              r.right > frame.right + 1),
        ).length;
      const gloss = content.querySelector('.english-gloss') as HTMLElement;
      const glossRect = gloss.getBoundingClientRect();
      const glossCut =
        glossRect.height > 0 &&
        (glossRect.top < stepsFrame.top - 1 || glossRect.bottom > stepsFrame.bottom + 1)
          ? 1
          : 0;
      const close = (
        document.getElementById('close-dialog') as HTMLElement
      ).getBoundingClientRect();
      const underClose = buttons
        .map((b) => b.getBoundingClientRect())
        .filter(
          (r) =>
            r.left < close.right &&
            r.right > close.left &&
            r.top < close.bottom &&
            r.bottom > close.top,
        ).length;
      return {
        overflowY: content.scrollHeight - content.clientHeight,
        itemOverflowY: steps.scrollHeight - steps.clientHeight,
        small,
        tinyText,
        cut,
        glossCut,
        underClose,
      };
    });
    const at = `${state} ${frame.width}x${frame.height}`;
    if (m.overflowY > 1) failures.push(`${at}: dialog scrolls ${m.overflowY} px`);
    if (m.itemOverflowY > 1) failures.push(`${at}: item area scrolls ${m.itemOverflowY} px`);
    if (m.small > 0) failures.push(`${at}: ${m.small} buttons under their floor`);
    if (m.tinyText > 0) failures.push(`${at}: ${m.tinyText} texts under 13 px`);
    if (m.cut > 0) failures.push(`${at}: gloss, feedback, footer or next cut off`);
    if (m.glossCut > 0) failures.push(`${at}: gloss below the item area`);
    if (m.underClose > 0) failures.push(`${at}: ${m.underClose} buttons under the close button`);
  }
  await page.setViewportSize(HOME);
}

test('the read-and-answer item fits landscape phone frames in daily practice', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile-pixel', 'frames are resized inside the test');
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.addInitScript((startMs) => {
    Date.now = () => startMs;
  }, new Date(2026, 11, 22, 8, 0, 0).getTime());
  await pinProfileUuid(page, '00000000-0000-4000-8000-000000000930');
  await page.setViewportSize(HOME);
  await page.goto('/');
  await waitForStoreBoot(page, { timeout: 120_000 });
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').tap();
  await expect(page.locator('body')).toHaveClass(/playing/);
  await page.evaluate(() => window.__game?.seedStageProgress('field', [1]));
  await page.evaluate(() => window.__game?.seedProgress({ bridgeComplete: true }));
  await page.evaluate(() => window.__game?.seedFactStats({ 'sk:en-look-read-answer': { box: 5 } }));
  await page.locator('#open-daily').tap();
  await expect(page.locator('#dialog')).toHaveAttribute('open', '');
  await waitDialogSettled(page);
  await expect(page.locator('.english-widget[data-kind="read-and-answer"]')).toBeVisible();
  const expected = await page.evaluate(() => window.__game?.island.currentAnswer());
  if (expected?.kind !== 'read-and-answer') throw new Error('expected the read item');

  const failures: string[] = [];
  await checkFrames(page, 'asking', failures);

  const wrong = expected.index === 0 ? 1 : 0;
  await page.locator(`.english-choice-grid [data-choice-index="${wrong}"]`).tap();
  await page.locator('.daily-hint').tap();
  await page.locator('.daily-hint').tap();
  await page.waitForTimeout(500);
  await checkFrames(page, 'wrong+hint', failures);

  await page.locator(`.english-choice-grid [data-choice-index="${expected.index}"]`).tap();
  await expect(page.locator('.daily-next')).toBeVisible();
  await checkFrames(page, 'answered', failures);

  expect(errors).toEqual([]);
  expect(failures).toEqual([]);
});

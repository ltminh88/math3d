// Trace-letter in "Luyện tập hôm nay" on landscape iPads: the pad keeps
// its planned 420 px floor and the dialog does not scroll, in the asking,
// wrong-with-hints and answered states. Only the one skill is seeded, so
// the day plans exactly this item.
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
  { width: 1194, height: 834 },
  { width: 1133, height: 744 },
  { width: 1024, height: 768 },
] as const;
const HOME = FRAMES[0];

async function measure(page: Page) {
  return page.evaluate(async () => {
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
        return r.width > 0 && r.height > 0 && Number.parseFloat(getComputedStyle(el).fontSize) < 13;
      }).length;
    const cut = [...content.querySelectorAll('.feedback, .daily-footer, .daily-next, .trace-pad')]
      .map((el) => el.getBoundingClientRect())
      .filter(
        (r) =>
          r.height > 0 &&
          (r.top < frame.top - 1 ||
            r.bottom > frame.bottom + 1 ||
            r.left < frame.left - 1 ||
            r.right > frame.right + 1),
      ).length;
    const steps = content.querySelector('.daily-steps') as HTMLElement | null;
    const close = (document.getElementById('close-dialog') as HTMLElement).getBoundingClientRect();
    const underClose = buttons
      .map((b) => b.getBoundingClientRect())
      .filter(
        (r) =>
          r.left < close.right &&
          r.right > close.left &&
          r.top < close.bottom &&
          r.bottom > close.top,
      ).length;
    const pad = content.querySelector('.trace-pad') as HTMLElement;
    const listen = content.querySelector('.english-listen') as HTMLElement;
    return {
      padWidth: pad.getBoundingClientRect().width,
      // Stacked, the pad starts under the listen button; side by side it starts above it.
      stacked: pad.getBoundingClientRect().top > listen.getBoundingClientRect().top,
      underClose,
      overflowY: content.scrollHeight - content.clientHeight,
      itemOverflowY:
        steps && /auto|scroll/.test(getComputedStyle(steps).overflowY)
          ? steps.scrollHeight - steps.clientHeight
          : 0,
      small,
      tinyText,
      cut,
    };
  });
}

async function checkFrames(page: Page, state: string, failures: string[]): Promise<void> {
  for (const frame of FRAMES) {
    await page.setViewportSize(frame);
    const m = await measure(page);
    const at = `${state} ${frame.width}x${frame.height}`;
    if (m.overflowY > 1) failures.push(`${at}: dialog scrolls ${m.overflowY} px`);
    if (m.itemOverflowY > 1) failures.push(`${at}: item area scrolls ${m.itemOverflowY} px`);
    if (m.small > 0) failures.push(`${at}: ${m.small} buttons under their floor`);
    if (m.tinyText > 0) failures.push(`${at}: ${m.tinyText} texts under 13 px`);
    if (m.cut > 0) failures.push(`${at}: pad, feedback, footer or next cut off`);
    if (m.underClose > 0) failures.push(`${at}: ${m.underClose} buttons under the close button`);
    if (m.padWidth < 420) failures.push(`${at}: trace pad ${Math.round(m.padWidth)} px < 420`);
    if (m.stacked) failures.push(`${at}: the pad sits under the words, not beside them`);
  }
  await page.setViewportSize(HOME);
}

/** Completes the letter by tapping its dots (open after a miss or hint). */
async function tapTraceDots(page: Page): Promise<void> {
  const count = await page.locator('[data-trace-dot]').count();
  expect(count).toBeGreaterThanOrEqual(1);
  for (let i = 0; i < count; i++) {
    let done = false;
    for (let attempt = 0; attempt < 3 && !done; attempt++) {
      await expect(page.locator(`[data-trace-dot="${i}"]`)).toBeEnabled({ timeout: 15000 });
      await page.locator(`[data-trace-dot="${i}"]`).tap();
      try {
        if (i + 1 < count) {
          await expect(page.locator(`[data-trace-dot="${i + 1}"]`)).toBeEnabled({
            timeout: 8000,
          });
        } else {
          await expect(page.locator('.daily-next')).toBeVisible({ timeout: 8000 });
        }
        done = true;
      } catch {
        // Swallowed (demo still playing) — tap again.
      }
    }
    expect(done).toBe(true);
  }
}

test('the trace pad fits landscape iPad frames in daily practice', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'tablet-portrait', 'frames are resized inside the test');
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.addInitScript((startMs) => {
    Date.now = () => startMs;
  }, new Date(2026, 11, 22, 8, 0, 0).getTime());
  await pinProfileUuid(page, '00000000-0000-4000-8000-000000000924');
  await page.setViewportSize(HOME);
  await page.goto('/');
  await waitForStoreBoot(page, { timeout: 120_000 });
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').tap();
  await expect(page.locator('body')).toHaveClass(/playing/);
  await page.evaluate(() => window.__game?.seedStageProgress('field', [1]));
  await page.evaluate(() => window.__game?.seedProgress({ bridgeComplete: true }));
  await page.evaluate(() => window.__game?.seedFactStats({ 'sk:en-trace-lower': { box: 5 } }));
  await page.locator('#open-daily').tap();
  await expect(page.locator('#dialog')).toHaveAttribute('open', '');
  await waitDialogSettled(page);
  await expect(page.locator('.english-widget[data-kind="trace-letter"]')).toBeVisible();
  const expected = await page.evaluate(() => window.__game?.island.currentAnswer());
  if (expected?.kind !== 'trace-letter') throw new Error('expected the trace item');

  const failures: string[] = [];
  await checkFrames(page, 'asking', failures);

  await page.locator('.daily-hint').tap();
  await page.locator('.daily-hint').tap();
  // The rung-2 demo runs 900 ms; measure after it settles.
  await page.waitForTimeout(1500);
  await checkFrames(page, 'wrong+hint', failures);

  await tapTraceDots(page);
  await expect(page.locator('.daily-next')).toBeVisible();
  await checkFrames(page, 'answered', failures);

  expect(errors).toEqual([]);
  expect(failures).toEqual([]);
});

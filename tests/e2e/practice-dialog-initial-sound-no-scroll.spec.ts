// The same-initial-sound board in "Luyện tập hôm nay" must fit short
// phone frames whole. At tier 3 (box 5, the longest board) the dialog
// scrolled 105-195 px on upright phones and the item area 131 px at
// 740x360, so the check button, the feedback line and the hint/leave
// row sat below the first frame. Only the one skill is seeded, so the
// day plans exactly this item. Measured asking, wrong with both hint
// rungs open, and answered, at the five phone frames.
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
  { width: 375, height: 667 },
  { width: 390, height: 664 },
  { width: 360, height: 740 },
  { width: 740, height: 360 },
  { width: 412, height: 839 },
] as const;
const HOME = FRAMES[4];

async function measure(page: Page) {
  return page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
    const content = document.getElementById('dialog-content') as HTMLElement;
    const frame = content.getBoundingClientRect();
    const small = [...content.querySelectorAll('button')]
      .map((b) => b.getBoundingClientRect())
      .filter((r) => r.width > 0 && r.height > 0 && (r.width < 44 || r.height < 44)).length;
    const tinyText = [...content.querySelectorAll('p, span, button')]
      .filter((el) => (el.textContent ?? '').trim().length > 0)
      .filter((el) => {
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0 && Number.parseFloat(getComputedStyle(el).fontSize) < 13;
      }).length;
    const cut = [...content.querySelectorAll('.feedback, .daily-footer, .english-check')]
      .map((el) => el.getBoundingClientRect())
      .filter((r) => r.height > 0 && (r.top < frame.top - 1 || r.bottom > frame.bottom + 1)).length;
    const steps = content.querySelector('.daily-steps') as HTMLElement | null;
    return {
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
    if (m.small > 0) failures.push(`${at}: ${m.small} buttons under 44 px`);
    if (m.tinyText > 0) failures.push(`${at}: ${m.tinyText} texts under 13 px`);
    if (m.cut > 0) failures.push(`${at}: check, feedback or footer cut off`);
  }
  await page.setViewportSize(HOME);
}

test('the initial-sound board fits phone frames in daily practice', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile-pixel', 'frames are resized inside the test');
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  // The day seed mixes in the profile id and the date, so pin both: the
  // same tier-3 board deals on every run.
  await page.addInitScript((startMs) => {
    Date.now = () => startMs;
  }, new Date(2026, 11, 22, 8, 0, 0).getTime());
  await pinProfileUuid(page, '00000000-0000-4000-8000-000000000913');
  await page.setViewportSize(HOME);
  await page.goto('/');
  await waitForStoreBoot(page, { timeout: 120_000 });
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').tap();
  await expect(page.locator('body')).toHaveClass(/playing/);
  await page.evaluate(() => window.__game?.seedStageProgress('field', [1]));
  await page.evaluate(() => window.__game?.seedProgress({ bridgeComplete: true }));
  await page.evaluate(() =>
    window.__game?.seedFactStats({ 'sk:en-initial-sound-match': { box: 5 } }),
  );
  await page.locator('#open-daily').tap();
  await expect(page.locator('#dialog')).toHaveAttribute('open', '');
  await waitDialogSettled(page);
  await expect(page.locator('.english-widget[data-kind="same-initial-sound"]')).toBeVisible();
  const expected = await page.evaluate(() => window.__game?.island.currentAnswer());
  if (expected?.kind !== 'same-initial-sound') throw new Error('expected the initial-sound item');
  const answers = new Set(expected.words);
  const choices = page.locator('.english-initial-sound-grid .english-choice');
  await expect(choices).toHaveCount(6);
  const labels = await choices.evaluateAll((els) =>
    els.map((el) => el.getAttribute('aria-label') ?? ''),
  );

  const failures: string[] = [];
  await checkFrames(page, 'asking', failures);

  // Wrong once, then both hint rungs.
  const wrongIndex = labels.findIndex((label) => !answers.has(label));
  await choices.nth(wrongIndex).tap();
  await page.locator('.english-check').tap();
  await expect(page.locator('.feedback')).toBeVisible();
  await page.locator('.daily-hint').tap();
  await page.locator('.daily-hint').tap();
  await checkFrames(page, 'wrong+hint', failures);

  // Answer it right: clear the wrong pick if it is still selected and
  // enabled, then pick every answer word.
  const wrong = choices.nth(wrongIndex);
  if ((await wrong.getAttribute('class'))?.includes('selected') && (await wrong.isEnabled())) {
    await wrong.tap();
  }
  for (const [index, label] of labels.entries()) {
    if (!answers.has(label)) continue;
    const choice = choices.nth(index);
    if (!((await choice.getAttribute('class'))?.includes('selected') ?? false)) {
      await choice.tap();
    }
  }
  await page.locator('.english-check').tap();
  await expect(page.locator('.daily-next')).toBeVisible();
  await checkFrames(page, 'answered', failures);

  expect(errors).toEqual([]);
  expect(failures).toEqual([]);
});

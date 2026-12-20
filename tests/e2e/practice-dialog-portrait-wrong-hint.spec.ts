// A number-pad item in the practice dialog must still fit a short phone held upright
// once a wrong answer and the hint both show. Lesson 1's number item kept the item-of
// eyebrow, the badge and a three-key-wide pad, and with the explanation and the hint
// open the dialog scrolled (59 px at 360x740, 109-112 px at 375x667 and 390x664). The
// profile id and the day are pinned so lesson 1 deals that item third on every run. A
// taller phone and iPad keep the roomy layout: eyebrow and badge stay shown there.
import { type Locator, type Page, test } from '@playwright/test';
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
  { width: 412, height: 839 },
  { width: 360, height: 740 },
  { width: 375, height: 667 },
  { width: 390, height: 664 },
  { width: 844, height: 390 },
  { width: 740, height: 360 },
  { width: 1194, height: 834 },
  { width: 834, height: 1194 },
] as const;
const HOME = FRAMES[0];

type PlannedStep =
  | { kind: 'number'; answer: number }
  | { kind: 'choice'; label: string }
  | { kind: 'verdict'; answer: boolean };

async function typeNumber(pad: Locator, value: number): Promise<void> {
  for (const digit of String(value)) {
    await pad.getByRole('button', { name: digit, exact: true }).tap();
  }
  await pad.getByRole('button', { name: 'Xong' }).tap();
}

async function solveItem(page: Page): Promise<void> {
  const steps = await page.evaluate(() => window.__lesson?.steps() as PlannedStep[] | null);
  if (!steps) throw new Error('lesson steps missing');
  for (const [i, step] of steps.entries()) {
    const row = page.locator('#dialog-content .daily-steps .kit-step').nth(i);
    if (step.kind === 'number') await typeNumber(row.locator('.kit-pad'), step.answer);
    else if (step.kind === 'choice') {
      await row
        .locator('.kit-choices')
        .getByRole('button', { name: step.label, exact: true })
        .tap();
    } else await row.locator(`[data-verdict="${step.answer}"]`).tap();
  }
  await page.locator('.daily-next').tap();
  await waitDialogSettled(page);
}

async function measure(page: Page) {
  return page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
    const content = document.getElementById('dialog-content') as HTMLElement;
    const frame = content.getBoundingClientRect();
    const small = [...content.querySelectorAll('button')]
      .map((b) => b.getBoundingClientRect())
      .filter((r) => r.width > 0 && r.height > 0 && (r.width < 44 || r.height < 44)).length;
    const cut = [...content.querySelectorAll('.feedback, .daily-hint-area, .daily-next')]
      .map((el) => el.getBoundingClientRect())
      .filter((r) => r.height > 0 && (r.top < frame.top - 1 || r.bottom > frame.bottom + 1)).length;
    const steps = content.querySelector('.daily-steps') as HTMLElement | null;
    const shown = (selector: string) => {
      const el = content.querySelector(selector);
      return el ? getComputedStyle(el).display !== 'none' : false;
    };
    return {
      overflowY: content.scrollHeight - content.clientHeight,
      itemOverflowY:
        steps && /auto|scroll/.test(getComputedStyle(steps).overflowY)
          ? steps.scrollHeight - steps.clientHeight
          : 0,
      small,
      cut,
      roomy: shown('.dialog-eyebrow') && shown('.daily-badge'),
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
    if (m.cut > 0) failures.push(`${at}: feedback, hint or next button cut off`);
    if (frame.height >= 834 && !m.roomy) failures.push(`${at}: eyebrow or badge hidden`);
  }
  await page.setViewportSize(HOME);
}

test('a number item fits short upright phones with the wrong answer and the hint open', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile-pixel', 'frames are resized inside the test');
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.addInitScript((startMs) => {
    Date.now = () => startMs;
  }, new Date(2026, 10, 21, 8, 0, 0).getTime());
  await pinProfileUuid(page, '00000000-0000-4000-8000-000000000003');
  await page.setViewportSize(HOME);
  await page.goto('/');
  await waitForStoreBoot(page, { timeout: 120_000 });
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').tap();
  await expect(page.locator('body')).toHaveClass(/playing/);
  await page.evaluate(() => window.__game?.seedStageProgress('field', [1]));
  await page.evaluate(() => window.__game?.seedProgress({ bridgeComplete: true }));
  await page.locator('#open-lesson').tap();
  await waitDialogSettled(page);
  const lesson = page.locator('button.lesson-row[data-lesson="1"]');
  await lesson.scrollIntoViewIfNeeded();
  await lesson.tap();
  await page.waitForFunction(() => '__lesson' in window);
  await waitDialogSettled(page);
  await solveItem(page);
  await solveItem(page);

  const state = await page.evaluate(() => window.__lesson?.state());
  expect(state?.factKey, 'third lesson item is the number-pad item').toBe('sk:num-sequence-1000');
  const steps = await page.evaluate(() => window.__lesson?.steps() as PlannedStep[] | null);
  const first = steps?.[0];
  if (first?.kind !== 'number') throw new Error('number step missing');

  const failures: string[] = [];
  await checkFrames(page, 'asking', failures);
  const pad = page.locator('#dialog-content .daily-steps .kit-step').first().locator('.kit-pad');
  await typeNumber(pad, first.answer + 1);
  await expect(page.locator('#dialog-content .feedback')).toBeVisible();
  await checkFrames(page, 'wrong', failures);
  await page.locator('.daily-hint').tap();
  await expect(page.locator('.daily-hint-area')).toBeVisible();
  await checkFrames(page, 'wrong and hint', failures);
  expect(failures, 'dialog states that scroll, shrink a button or cut a row off').toEqual([]);
  expect(errors).toEqual([]);
});

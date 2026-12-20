// A lesson item whose choices are long words ("Số 687 viết bằng chữ thế
// nào?", four readings of 22-24 characters) must fit the dialog frame
// without the item area scrolling inside itself, on every frame and in
// the asking, wrong and hint states. On a phone-landscape frame the
// choices used to size to their text, so a long reading took a whole row
// and the four choices stacked past the frame (9 px while asking, 40 px
// with the hint). The profile id is pinned so lesson 1 deals that item
// third on every run: one id deals a 22-character longest choice, the
// other a 24-character one, the longest the skill makes.
import { type Locator, type Page, test } from '@playwright/test';
import {
  expect,
  SLOW_TEST_MS,
  waitDialogSettled,
  waitForStoreBoot,
} from './legacy-live-save-fixtures';
import { solveSetClock } from './lesson-walkthrough-helpers';
import { pinProfileUuid } from './pin-profile-uuid';
import { readTableQuestionAnswer } from './table-question-parser';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS * 3 });

const FRAMES = [
  { width: 412, height: 839 },
  { width: 360, height: 740 },
  { width: 844, height: 390 },
  { width: 740, height: 360 },
  { width: 1194, height: 834 },
  { width: 834, height: 1194 },
] as const;
const HOME = FRAMES[0];

const CASES = [
  {
    uuid: '00000000-0000-4000-8000-000000000062',
    story: 'Số 687 viết bằng chữ thế nào?',
    longest: 22,
  },
  {
    uuid: '00000000-0000-4000-8000-000000002548',
    story: 'Số 989 viết bằng chữ thế nào?',
    longest: 24,
  },
] as const;

type PlannedStep =
  | { kind: 'number'; answer: number }
  | { kind: 'choice'; label: string }
  | { kind: 'multi'; ids: string[] }
  | { kind: 'verdict'; answer: boolean }
  | { kind: 'set-clock'; h: number; m: number }
  | { kind: 'order'; tiles: string[]; answer: number[] }
  | { kind: 'match'; left: string[]; right: string[]; pairs: number[] };

interface Measured {
  overflowY: number;
  overflowX: number;
  itemOverflowY: number;
  /** Room between the dialog and the tallest it may grow on this frame. */
  frameSpareY: number;
  smallButtons: string[];
  cutOff: string[];
  choiceFontPx: number;
}

async function measure(page: Page): Promise<Measured> {
  return page.evaluate(async () => {
    await document.fonts.ready;
    const content = document.getElementById('dialog-content');
    if (!content) throw new Error('dialog missing');
    const frame = content.getBoundingClientRect();
    const smallButtons: string[] = [];
    for (const button of content.querySelectorAll('button')) {
      const box = button.getBoundingClientRect();
      if (box.width === 0 || box.height === 0) continue;
      if (box.width < 44 || box.height < 44) {
        smallButtons.push(
          `${button.className} "${(button.textContent ?? '').trim().slice(0, 24)}" ` +
            `${Math.round(box.width)}x${Math.round(box.height)}`,
        );
      }
    }
    const cutOff: string[] = [];
    const watched = content.querySelectorAll(
      '.feedback, #feedback, .daily-next, #next-question, .hint-area, .daily-hint-area',
    );
    for (const el of watched) {
      const box = el.getBoundingClientRect();
      if (box.width === 0 || box.height === 0) continue;
      if ((el.textContent ?? '').trim() === '' && !el.classList.contains('daily-next')) continue;
      if (
        box.top < frame.top - 1 ||
        box.bottom > frame.bottom + 1 ||
        box.left < frame.left - 1 ||
        box.right > frame.right + 1
      ) {
        cutOff.push(`${el.className} outside the dialog frame`);
      }
    }
    const itemAreas = [...content.querySelectorAll('.daily-steps, .hint-area, .daily-hint-area')];
    const dialog = document.getElementById('dialog');
    const choice = content.querySelector('.kit-choices button');
    return {
      overflowY: content.scrollHeight - content.clientHeight,
      overflowX: content.scrollWidth - content.clientWidth,
      itemOverflowY: Math.max(0, ...itemAreas.map((el) => el.scrollHeight - el.clientHeight)),
      frameSpareY: dialog
        ? Math.round(window.innerHeight - 12 - dialog.getBoundingClientRect().height)
        : 0,
      smallButtons,
      cutOff,
      choiceFontPx: choice ? Number.parseFloat(getComputedStyle(choice).fontSize) : 0,
    };
  });
}

const failures: string[] = [];
const lines: string[] = [];

async function checkFrames(page: Page, label: string, hintSpare = false): Promise<void> {
  for (const frame of FRAMES) {
    await page.setViewportSize(frame);
    const m = await measure(page);
    const where = `${label} ${frame.width}x${frame.height}`;
    lines.push(
      `${where}: overflow ${m.overflowY}/${m.overflowX} item ${m.itemOverflowY} ` +
        `spare ${m.frameSpareY} font ${m.choiceFontPx}`,
    );
    if (m.overflowY > 1) failures.push(`${where}: scrolls ${m.overflowY} px inside the dialog`);
    if (m.itemOverflowY > 1)
      failures.push(`${where}: item area scrolls ${m.itemOverflowY} px inside itself`);
    if (m.overflowX > 1) failures.push(`${where}: scrolls ${m.overflowX} px sideways`);
    for (const small of m.smallButtons) failures.push(`${where}: button under 44 px: ${small}`);
    for (const cut of m.cutOff) failures.push(`${where}: cut off: ${cut}`);
    if (frame.width === 740 && frame.height === 360) {
      if (m.choiceFontPx < 16)
        failures.push(`${where}: choice text shrank to ${m.choiceFontPx} px`);
      if (hintSpare && m.frameSpareY < 4)
        failures.push(`${where}: hint state leaves only ${m.frameSpareY} px to spare`);
    }
  }
  await page.setViewportSize(HOME);
}

async function typeNumber(pad: Locator, value: number): Promise<void> {
  for (const digit of String(value))
    await pad.getByRole('button', { name: digit, exact: true }).tap();
  await pad.getByRole('button', { name: 'Xong' }).tap();
}

/** Solves the current step-kit item through its planned steps. */
async function solveSteps(page: Page, steps: PlannedStep[]): Promise<void> {
  const panel = page.locator('#dialog-content');
  for (const [i, step] of steps.entries()) {
    const row = panel.locator('.daily-steps .kit-step').nth(i);
    if (step.kind === 'number') await typeNumber(row.locator('.kit-pad'), step.answer);
    else if (step.kind === 'choice')
      await row
        .locator('.kit-choices')
        .getByRole('button', { name: step.label, exact: true })
        .tap();
    else if (step.kind === 'verdict') await row.locator(`[data-verdict="${step.answer}"]`).tap();
    else if (step.kind === 'set-clock') await solveSetClock(page, row, step, true);
    else if (step.kind === 'order') {
      for (const ti of step.answer)
        await row
          .locator('.kit-order__bank')
          .getByRole('button', { name: step.tiles[ti], exact: true })
          .tap();
      await row.locator('.kit-order__done').tap();
    } else if (step.kind === 'match') {
      const left = (label: string) =>
        row.locator('.kit-match__column').first().getByRole('button', { name: label, exact: true });
      const right = (label: string) =>
        row.locator('.kit-match__column').nth(1).getByRole('button', { name: label, exact: true });
      for (let li = 0; li < step.left.length; li++) {
        await left(step.left[li] as string).tap();
        await right(step.right[step.pairs[li] as number] as string).tap();
      }
      await row.locator('.kit-match__done').tap();
    } else {
      for (const id of step.ids) await row.locator(`[data-choice="${id}"]`).tap();
      await row.locator('.kit-multi__done').tap();
    }
  }
}

/** Solves the lesson item on screen, whatever kind it is, and moves on. */
async function solveCurrentItem(page: Page): Promise<void> {
  const state = await page.evaluate(() => window.__lesson?.state());
  const content = page.locator('#dialog-content');
  if (state?.kind === 'quiz') {
    const answer = await readTableQuestionAnswer(content);
    const answers = content.locator('.answers .answer');
    const values = await answers.evaluateAll((els) =>
      els.map((el) => Number((el as HTMLElement).dataset.value)),
    );
    await answers.nth(values.indexOf(answer)).tap();
    await expect(content.locator('#feedback')).toHaveClass(/success/);
    await content.locator('#next-question').tap();
  } else {
    const steps = await page.evaluate(() => window.__lesson?.steps() as PlannedStep[] | null);
    if (!steps) throw new Error('lesson steps missing');
    await solveSteps(page, steps);
    await expect(page.locator('.daily-next')).toBeVisible();
    await page.locator('.daily-next').tap();
  }
  await waitDialogSettled(page);
}

for (const { uuid, story, longest } of CASES) {
  test(`long word choices (${longest} characters) fit every frame without scrolling`, async ({
    browser,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'mobile-pixel', 'frames are resized inside the test');
    failures.length = 0;
    lines.length = 0;
    const context = await browser.newContext({ locale: 'vi-VN', hasTouch: true });
    const page = await context.newPage();
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    try {
      // A fixed day and profile id, so lesson 1 deals the same items on
      // every machine; the lesson seed does not depend on the daily run.
      await page.addInitScript((startMs) => {
        Date.now = () => startMs;
      }, new Date(2026, 10, 21, 8, 0, 0).getTime());
      await pinProfileUuid(page, uuid);
      await page.setViewportSize(HOME);
      await page.goto('/');
      await waitForStoreBoot(page, { timeout: 120_000 });
      await page.waitForFunction(() => '__game' in window);
      await page.locator('#play').tap();
      await expect(page.locator('body')).toHaveClass(/playing/);
      await page.evaluate(() => window.__game?.seedStageProgress('field', [1]));
      await page.evaluate(() => window.__game?.seedProgress({ bridgeComplete: true }));
      await page.evaluate(() =>
        window.__game?.seedFactStats({
          'mul:3x4': { box: 1 },
          'sk:wp-times-then-add': { box: 2 },
          'sk:en-letters-a-d': { box: 1 },
          'sk:en-words-a-d': { box: 1 },
          'sk:en-topic-colors': { box: 1 },
        }),
      );

      await page.locator('#open-lesson').tap();
      await expect(page.locator('#dialog-content')).toContainText('Chọn bài để luyện');
      await waitDialogSettled(page);
      const row = page.locator('button.lesson-row[data-lesson="1"]');
      await row.scrollIntoViewIfNeeded();
      await row.tap();
      await page.waitForFunction(() => '__lesson' in window);
      await waitDialogSettled(page);

      await solveCurrentItem(page);
      await solveCurrentItem(page);

      const state = await page.evaluate(() => window.__lesson?.state());
      expect(state?.factKey, 'third lesson item is the long-choice skill').toBe(
        'sk:num-read-write-1000',
      );
      await expect(page.locator('#dialog-content')).toContainText(story);
      const labels = await page
        .locator('.kit-choices button')
        .evaluateAll((els) => els.map((el) => (el.textContent ?? '').trim()));
      expect(labels, 'four word choices').toHaveLength(4);
      expect(Math.max(...labels.map((label) => label.length)), 'longest choice').toBe(longest);

      const label = `long choice ${longest}`;
      await checkFrames(page, `${label} asking`);

      const steps = await page.evaluate(() => window.__lesson?.steps() as PlannedStep[] | null);
      const choice = steps?.find((step) => step.kind === 'choice');
      if (choice?.kind !== 'choice') throw new Error('choice step missing');
      const wrong = labels.find((text) => text !== choice.label);
      if (!wrong) throw new Error('wrong choice missing');
      await page.locator('.kit-choices').getByRole('button', { name: wrong, exact: true }).tap();
      await expect(page.locator('#dialog-content .feedback')).toBeVisible();
      await checkFrames(page, `${label} wrong`);

      await page.locator('.daily-hint').tap();
      await expect(page.locator('.daily-hint-area')).toBeVisible();
      await checkFrames(page, `${label} hint`, true);

      console.log(`long choice frames:\n${lines.join('\n')}`);
      expect(failures, 'dialog states that scroll, shrink a button or cut feedback off').toEqual(
        [],
      );
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
}

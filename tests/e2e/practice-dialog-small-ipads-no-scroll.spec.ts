// The practice dialog on smaller iPads: upright 768x1024 and 810x1080
// frames and sideways 1024x768 and 1133x744 touch frames must fit the
// daily items (an English picture item and a number-pad skill among them)
// and a lesson item with a scene picture, asking, with the hint open (and
// wrong beside it on the number-pad item) and answered, without scrolling
// inside the dialog, cutting feedback off
// or shrinking a button under the 44 px touch target. The roomier
// 834x1194 and 1194x834 frames keep their layout: the eyebrow and badge
// stay on the English item and the scene picture keeps its tall caps.
// One test on the touch tablet project, resizing through the frames the
// way the other practice dialog no-scroll specs resize.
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
  { width: 768, height: 1024 },
  { width: 810, height: 1080 },
  { width: 1024, height: 768 },
  { width: 1133, height: 744 },
] as const;
const HOME = FRAMES[0];
const ROOMY = [
  { width: 834, height: 1194 },
  { width: 1194, height: 834 },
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
  smallButtons: string[];
  cutOff: string[];
}

async function measure(page: Page): Promise<Measured> {
  return page.evaluate(async () => {
    await document.fonts.ready;
    const content = document.getElementById('dialog-content');
    const dialog = document.getElementById('dialog');
    if (!content || !dialog) throw new Error('dialog missing');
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
      '.feedback, #feedback, .daily-next, #next-question, .english-gloss, .hint-area, .daily-hint-area',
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
        cutOff.push(
          `${el.className} ${Math.round(box.left)},${Math.round(box.top)}-` +
            `${Math.round(box.right)},${Math.round(box.bottom)} outside ` +
            `${Math.round(frame.left)},${Math.round(frame.top)}-` +
            `${Math.round(frame.right)},${Math.round(frame.bottom)}`,
        );
      }
    }
    const dialogBox = dialog.getBoundingClientRect();
    if (
      dialogBox.left < -1 ||
      dialogBox.top < -1 ||
      dialogBox.right > window.innerWidth + 1 ||
      dialogBox.bottom > window.innerHeight + 1
    ) {
      cutOff.push('dialog outside the viewport');
    }
    const itemAreas = content.querySelectorAll('.daily-steps, .hint-area, .daily-hint-area');
    return {
      overflowY: content.scrollHeight - content.clientHeight,
      overflowX: content.scrollWidth - content.clientWidth,
      itemOverflowY: Math.max(0, ...[...itemAreas].map((el) => el.scrollHeight - el.clientHeight)),
      smallButtons,
      cutOff,
    };
  });
}

const failures: string[] = [];
const lines: string[] = [];

async function checkFrames(page: Page, label: string): Promise<void> {
  for (const frame of FRAMES) {
    await page.setViewportSize(frame);
    const m = await measure(page);
    const where = `${label} ${frame.width}x${frame.height}`;
    lines.push(`${where}: overflow ${m.overflowY}/${m.overflowX} item ${m.itemOverflowY}`);
    if (m.overflowY > 1) failures.push(`${where}: scrolls ${m.overflowY} px inside the dialog`);
    if (m.itemOverflowY > 1)
      failures.push(`${where}: item area scrolls ${m.itemOverflowY} px inside itself`);
    if (m.overflowX > 1) failures.push(`${where}: scrolls ${m.overflowX} px sideways`);
    for (const small of m.smallButtons) failures.push(`${where}: button under 44 px: ${small}`);
    for (const cut of m.cutOff) failures.push(`${where}: cut off: ${cut}`);
  }
  await page.setViewportSize(HOME);
}

/** The roomier frames keep the eyebrow and badge on the current item. */
async function checkRoomyChrome(page: Page, label: string): Promise<void> {
  for (const frame of ROOMY) {
    await page.setViewportSize(frame);
    const chrome = await page.evaluate(() => {
      const eyebrow = document.querySelector('#dialog-content > .dialog-eyebrow');
      const badge = document.querySelector('#dialog-content > .daily-badge');
      return {
        eyebrow: eyebrow ? getComputedStyle(eyebrow).display : 'missing',
        badge: badge ? getComputedStyle(badge).display : 'missing',
      };
    });
    expect(chrome.eyebrow, `${label} eyebrow stays ${frame.width}x${frame.height}`).not.toBe(
      'none',
    );
    expect(chrome.badge, `${label} badge stays ${frame.width}x${frame.height}`).not.toBe('none');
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

/**
 * Opens the hint, answers the first number step wrong so the feedback line
 * shows beside it, measures that tallest state, then clears the pad so the
 * planned steps can still be solved. Returns false when the item has no
 * number step to answer wrong.
 */
async function checkWrongWithHint(
  page: Page,
  label: string,
  steps: PlannedStep[],
): Promise<boolean> {
  const first = steps[0];
  if (!first || first.kind !== 'number') return false;
  await page.locator('.daily-hint').tap();
  await expect(page.locator('.daily-hint-area')).toBeVisible();
  const pad = page.locator('#dialog-content .daily-steps .kit-step').first().locator('.kit-pad');
  await typeNumber(pad, first.answer + 1);
  await page.waitForTimeout(400);
  await checkFrames(page, `${label} wrong with hint`);
  const clear = pad.getByRole('button', { name: /xoá|xóa/i });
  if ((await clear.count()) > 0) await clear.first().tap();
  return true;
}

const islandAnswer = (page: Page) => page.evaluate(() => window.__game?.island.currentAnswer());

test('practice dialog fits smaller iPad frames without inner scrolling', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'tablet-landscape', 'frames are resized inside the test');
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));

  // A fixed day and a pinned profile id, so the daily set draws the same
  // English kinds on every machine (the daily spec's draw).
  await page.addInitScript((startMs) => {
    Date.now = () => startMs;
  }, new Date(2026, 10, 21, 8, 0, 0).getTime());
  await pinProfileUuid(page, '00000000-0000-4000-8000-000000000006');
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

  await page.locator('#open-daily').tap();
  await expect(page.locator('#dialog')).toHaveAttribute('open', '');
  await waitDialogSettled(page);
  await page.waitForFunction(() => '__daily' in window);
  expect((await page.evaluate(() => window.__daily?.state()))?.total, 'daily items').toBe(5);

  const seenKinds = new Set<string>();
  let wrongWithHint = false;
  for (let item = 0; item < 5; item++) {
    const state = await page.evaluate(() => window.__daily?.state());
    const content = page.locator('#dialog-content');
    if (state?.kind === 'quiz') {
      seenKinds.add('quiz');
      await checkFrames(page, 'daily quiz asking');
      const answer = await readTableQuestionAnswer(content);
      const answers = content.locator('.answers .answer');
      const values = await answers.evaluateAll((els) =>
        els.map((el) => Number((el as HTMLElement).dataset.value)),
      );
      await answers.nth(values.findIndex((v) => v !== answer)).tap();
      await expect(content.locator('#feedback')).toHaveClass(/gentle/);
      await checkFrames(page, 'daily quiz wrong');
      await answers.nth(values.indexOf(answer)).tap();
      await expect(content.locator('#feedback')).toHaveClass(/success/);
      await checkFrames(page, 'daily quiz answered');
      await content.locator('#next-question').tap();
    } else if (state?.skillId?.startsWith('en-')) {
      await expect(page.locator('.english-widget')).toBeVisible();
      const expected = await islandAnswer(page);
      if (!expected) throw new Error('no English answer');
      seenKinds.add(expected.kind);
      const label = `daily ${expected.kind}`;
      await checkFrames(page, `${label} asking`);
      await checkRoomyChrome(page, label);
      if (expected.kind === 'letter-pick' || expected.kind === 'listen-pick-picture') {
        const choices = page.locator('.english-choice-grid .english-choice');
        const count = await choices.count();
        await choices.nth((expected.index + 1) % count).tap();
        await page.waitForTimeout(400);
        await checkFrames(page, `${label} wrong`);
        await choices.nth(expected.index).tap();
      } else if (expected.kind === 'match-pairs') {
        const words = page.locator('.english-pair-column').nth(0);
        const pictures = page.locator('.english-pair-column').nth(1);
        const [first, second] = expected.pairs;
        if (!first || !second) throw new Error('match pairs missing');
        await words.getByRole('button', { name: first.word, exact: true }).tap();
        await pictures.getByRole('button', { name: second.word, exact: true }).tap();
        await page.waitForTimeout(400);
        await checkFrames(page, `${label} wrong`);
        for (const pair of expected.pairs) {
          await words.getByRole('button', { name: pair.word, exact: true }).tap();
          await pictures.getByRole('button', { name: pair.word, exact: true }).tap();
        }
      } else {
        throw new Error(`unexpected daily English kind ${expected.kind}`);
      }
      await expect(page.locator('.daily-next')).toBeVisible();
      await checkFrames(page, `${label} answered`);
      await page.locator('.daily-next').tap();
    } else {
      seenKinds.add('skill');
      await checkFrames(page, 'daily skill asking');
      const steps = await page.evaluate(() => window.__daily?.steps() as PlannedStep[] | null);
      if (!steps) throw new Error('daily skill steps missing');
      wrongWithHint = (await checkWrongWithHint(page, 'daily skill', steps)) || wrongWithHint;
      await solveSteps(page, steps);
      await expect(page.locator('.daily-next')).toBeVisible();
      await checkFrames(page, 'daily skill answered');
      await page.locator('.daily-next').tap();
    }
    await waitDialogSettled(page);
  }
  await expect(page.locator('#dialog-content')).toContainText('Xong rồi!');
  expect(seenKinds.has('listen-pick-picture'), 'an English picture item measured').toBe(true);
  expect(wrongWithHint, 'a number-pad item measured wrong with the hint open').toBe(true);
  await page.locator('#daily-back').tap();
  await expect(page.locator('#dialog')).not.toHaveAttribute('open', '');

  // A lesson item with a scene picture (the area-counting lesson), asking,
  // wrong with the hint open and answered.
  await page.locator('#open-lesson').tap();
  await expect(page.locator('#dialog-content')).toContainText('Chọn bài để luyện');
  await waitDialogSettled(page);
  const row = page.locator('button.lesson-row[data-lesson="51"]');
  await row.evaluate((el) => {
    const topic = el.closest('details');
    if (topic) topic.open = true;
    el.scrollIntoView({ block: 'center' });
  });
  await row.tap();
  await page.waitForFunction(() => '__lesson' in window);
  let sceneMeasured = false;
  for (let item = 0; item < 10 && !sceneMeasured; item++) {
    const state = await page.evaluate(() => window.__lesson?.state());
    const content = page.locator('#dialog-content');
    if (state?.kind === 'quiz') {
      const answer = await readTableQuestionAnswer(content);
      const answers = content.locator('.answers .answer');
      const values = await answers.evaluateAll((els) =>
        els.map((el) => Number((el as HTMLElement).dataset.value)),
      );
      await answers.nth(values.indexOf(answer)).tap();
      await content.locator('#next-question').tap();
    } else {
      const hasScene = await page.evaluate(
        () => (document.querySelector('.daily-scene')?.childElementCount ?? 0) > 0,
      );
      const steps = await page.evaluate(() => window.__lesson?.steps() as PlannedStep[] | null);
      if (!steps) throw new Error('lesson steps missing');
      if (hasScene && steps.some((step) => step.kind === 'number')) {
        const label = `lesson scene ${state?.skillId}`;
        await checkFrames(page, `${label} asking`);
        await page.locator('.daily-hint').tap();
        await expect(page.locator('.daily-hint-area')).toBeVisible();
        await checkFrames(page, `${label} hint`);
        // The roomier frames keep the picture's tall caps: 38vh upright,
        // the sideways cap the tablet layout already had.
        await page.setViewportSize(ROOMY[0]);
        const portraitCap = await page.evaluate(() => {
          const svg = document.querySelector('.daily-scene svg');
          return svg ? getComputedStyle(svg).maxHeight : 'missing';
        });
        expect(portraitCap, 'roomy upright picture cap stays').toBe('453.72px');
        await page.setViewportSize(ROOMY[1]);
        const landscapeCap = await page.evaluate(() => {
          const svg = document.querySelector('.daily-scene svg');
          return svg ? getComputedStyle(svg).maxHeight : 'missing';
        });
        expect(landscapeCap, 'roomy sideways picture cap stays').toBe('483.72px');
        await page.setViewportSize(HOME);
        await solveSteps(page, steps);
        await expect(page.locator('.daily-next')).toBeVisible();
        await checkFrames(page, `${label} answered`);
        sceneMeasured = true;
      } else {
        await solveSteps(page, steps);
        await page.locator('.daily-next').tap();
      }
    }
    await waitDialogSettled(page);
  }
  expect(sceneMeasured, 'a scene item measured').toBe(true);

  console.log(`daily kinds seen: ${[...seenKinds].join(', ')}`);
  console.log(`small iPad dialog frames:\n${lines.join('\n')}`);
  expect(failures, 'dialog states that scroll, shrink a button or cut feedback off').toEqual([]);
  expect(errors).toEqual([]);
});

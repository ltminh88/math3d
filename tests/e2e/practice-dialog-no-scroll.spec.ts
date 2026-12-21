// The daily-practice and lesson-review dialog must fit its frame without
// scrolling inside it: every measured kind (math quiz, math skill, the
// English letter / listening / matching kinds, and the first lesson's
// items) in the asking, wrong-or-hint and answered states, resized through
// phone portrait, phone landscape and tablet landscape frames in one test
// on one project, the way the island no-scroll spec resizes. The tablet
// portrait frame is measured too, so the roomy layout there stays as it is.
// Buttons keep the 44 px touch target and the feedback and next button are
// never cut off by the frame.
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
  | { kind: 'multi'; ids: string[] }
  | { kind: 'verdict'; answer: boolean }
  | { kind: 'set-clock'; h: number; m: number }
  | { kind: 'order'; tiles: string[]; answer: number[] }
  | { kind: 'match'; left: string[]; right: string[]; pairs: number[] };

interface Measured {
  overflowY: number;
  overflowX: number;
  /** Overflow inside the item area itself, when it scrolls on its own. */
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
    // The feedback line and the way onward must sit inside the visible
    // frame, never below its fold or clipped by an edge.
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

const islandAnswer = (page: Page) => page.evaluate(() => window.__game?.island.currentAnswer());

test('daily and lesson dialog items fit every frame without inner scrolling', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile-pixel', 'frames are resized inside the test');
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));

  // A fixed day, so the daily set and its English kinds are the same on
  // every machine (the date seed the daily spec uses).
  await page.addInitScript((startMs) => {
    Date.now = () => startMs;
  }, new Date(2026, 10, 21, 8, 0, 0).getTime());
  // The daily seed mixes the profile id, and a fresh profile's id is a
  // random UUID: the two word skills then draw the same kind half the
  // time and the kind assert below fails at random. Pin the profile id
  // so the draw is the same every run; this id draws both
  // listen-pick-picture and match-pairs.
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
  const daily = await page.evaluate(() => window.__daily?.state());
  expect(daily?.total, 'daily items planned').toBe(5);

  const seenKinds = new Set<string>();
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
      const right = values.indexOf(answer);
      const wrong = values.findIndex((v) => v !== answer);
      await answers.nth(wrong).tap();
      await expect(content.locator('#feedback')).toHaveClass(/gentle/);
      await checkFrames(page, 'daily quiz wrong');
      await answers.nth(right).tap();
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
      await page.locator('.daily-hint').tap();
      await expect(page.locator('.daily-hint-area')).toBeVisible();
      await checkFrames(page, 'daily skill hint');
      const steps = await page.evaluate(() => window.__daily?.steps() as PlannedStep[] | null);
      if (!steps) throw new Error('daily skill steps missing');
      await solveSteps(page, steps);
      await expect(page.locator('.daily-next')).toBeVisible();
      await checkFrames(page, 'daily skill answered');
      await page.locator('.daily-next').tap();
    }
    await waitDialogSettled(page);
  }
  await expect(page.locator('#dialog-content')).toContainText('Xong rồi!');
  console.log(`daily kinds seen: ${[...seenKinds].join(', ')}`);
  console.log(`practice dialog frames so far:\n${lines.join('\n')}`);
  for (const kind of ['quiz', 'skill', 'letter-pick', 'listen-pick-picture', 'match-pairs']) {
    expect(seenKinds.has(kind), `daily kind measured: ${kind}`).toBe(true);
  }
  await page.locator('#daily-back').tap();
  await expect(page.locator('#dialog')).not.toHaveAttribute('open', '');

  // The first lesson's items, asking / hint / answered.
  await page.locator('#open-lesson').tap();
  await expect(page.locator('#dialog-content')).toContainText('Chọn bài để luyện');
  await waitDialogSettled(page);
  const row = page.locator('button.lesson-row[data-lesson="1"]');
  await row.scrollIntoViewIfNeeded();
  await row.tap();
  await page.waitForFunction(() => '__lesson' in window);
  const lessonTotal = (await page.evaluate(() => window.__lesson?.state()))?.total ?? 0;
  expect(lessonTotal, 'lesson items planned').toBeGreaterThan(0);
  const lessonItems = Math.min(4, lessonTotal);
  for (let item = 0; item < lessonItems; item++) {
    const state = await page.evaluate(() => window.__lesson?.state());
    const content = page.locator('#dialog-content');
    const label = `lesson item ${item + 1} ${state?.kind}`;
    await checkFrames(page, `${label} asking`);
    if (state?.kind === 'quiz') {
      const answer = await readTableQuestionAnswer(content);
      const answers = content.locator('.answers .answer');
      const values = await answers.evaluateAll((els) =>
        els.map((el) => Number((el as HTMLElement).dataset.value)),
      );
      await answers.nth(values.findIndex((v) => v !== answer)).tap();
      await checkFrames(page, `${label} wrong`);
      await answers.nth(values.indexOf(answer)).tap();
      await expect(content.locator('#feedback')).toHaveClass(/success/);
      await checkFrames(page, `${label} answered`);
      await content.locator('#next-question').tap();
    } else {
      await page.locator('.daily-hint').tap();
      await expect(page.locator('.daily-hint-area')).toBeVisible();
      await checkFrames(page, `${label} hint`);
      const steps = await page.evaluate(() => window.__lesson?.steps() as PlannedStep[] | null);
      if (!steps) throw new Error('lesson steps missing');
      await solveSteps(page, steps);
      await expect(page.locator('.daily-next')).toBeVisible();
      await checkFrames(page, `${label} answered`);
      await page.locator('.daily-next').tap();
    }
    await waitDialogSettled(page);
  }

  console.log(`practice dialog frames:\n${lines.join('\n')}`);
  expect(failures, 'dialog states that scroll, shrink a button or cut feedback off').toEqual([]);
  expect(errors).toEqual([]);
});

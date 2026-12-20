// Scene items in the lesson dialog on a tablet portrait frame: the tall
// picture cap left a number-pad item with its hint open scrolling a few
// pixels, cutting the hint and the way onward. A circle, an area-counting
// and a clock lesson each contribute a scene item (the first number-pad
// one where the lesson has them), measured asking and with the hint open;
// the dialog must not scroll and nothing may be cut off.
import { type Locator, type Page, test } from '@playwright/test';
import {
  expect,
  SLOW_TEST_MS,
  waitDialogSettled,
  waitForStoreBoot,
} from './legacy-live-save-fixtures';
import { solveSetClock } from './lesson-walkthrough-helpers';
import { readTableQuestionAnswer } from './table-question-parser';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS * 3 });

const TABLET_PORTRAIT = { width: 834, height: 1194 };

type PlannedStep =
  | { kind: 'number'; answer: number }
  | { kind: 'choice'; label: string }
  | { kind: 'multi'; ids: string[] }
  | { kind: 'verdict'; answer: boolean }
  | { kind: 'set-clock'; h: number; m: number }
  | { kind: 'order'; tiles: string[]; answer: number[] }
  | { kind: 'match'; left: string[]; right: string[]; pairs: number[] };

const failures: string[] = [];
const lines: string[] = [];

async function check(page: Page, label: string): Promise<void> {
  const m = await page.evaluate(async () => {
    await document.fonts.ready;
    const content = document.getElementById('dialog-content');
    const dialog = document.getElementById('dialog');
    if (!content || !dialog) throw new Error('dialog missing');
    const frame = content.getBoundingClientRect();
    const cutOff: string[] = [];
    for (const el of content.querySelectorAll('.feedback, .daily-next, .daily-hint-area')) {
      const box = el.getBoundingClientRect();
      if (box.width === 0 || box.height === 0) continue;
      if ((el.textContent ?? '').trim() === '' && !el.classList.contains('daily-next')) continue;
      if (box.top < frame.top - 1 || box.bottom > frame.bottom + 1)
        cutOff.push(
          `${el.className} ${Math.round(box.top)}-${Math.round(box.bottom)} outside ` +
            `${Math.round(frame.top)}-${Math.round(frame.bottom)}`,
        );
    }
    const dialogBox = dialog.getBoundingClientRect();
    if (dialogBox.bottom > window.innerHeight + 1 || dialogBox.top < -1)
      cutOff.push('dialog outside the viewport');
    const svg = content.querySelector('.daily-scene svg');
    return {
      overflowY: content.scrollHeight - content.clientHeight,
      overflowX: content.scrollWidth - content.clientWidth,
      sceneHeight: svg ? Math.round(svg.getBoundingClientRect().height) : 0,
      sceneCap: svg ? getComputedStyle(svg).maxHeight : 'missing',
      cutOff,
    };
  });
  lines.push(
    `${label}: overflow ${m.overflowY}/${m.overflowX} scene ${m.sceneHeight}px cap ${m.sceneCap}`,
  );
  if (m.overflowY > 1) failures.push(`${label}: scrolls ${m.overflowY} px inside the dialog`);
  if (m.overflowX > 1) failures.push(`${label}: scrolls ${m.overflowX} px sideways`);
  for (const cut of m.cutOff) failures.push(`${label}: cut off: ${cut}`);
}

async function typeNumber(pad: Locator, value: number): Promise<void> {
  for (const digit of String(value))
    await pad.getByRole('button', { name: digit, exact: true }).tap();
  await pad.getByRole('button', { name: 'Xong' }).tap();
}

/** Answers the first step wrongly, so the feedback and the way onward show. */
async function answerWrong(page: Page, steps: PlannedStep[]): Promise<void> {
  const row = page.locator('#dialog-content .daily-steps .kit-step').first();
  const step = steps[0];
  if (!step) return;
  if (step.kind === 'number') await typeNumber(row.locator('.kit-pad'), step.answer + 1);
  else if (step.kind === 'choice') {
    const buttons = row.locator('.kit-choices button');
    const labels = await buttons.evaluateAll((els) =>
      els.map((el) => (el.textContent ?? '').trim()),
    );
    const wrong = labels.findIndex((label) => label !== step.label);
    if (wrong >= 0) await buttons.nth(wrong).tap();
  } else if (step.kind === 'verdict') await row.locator(`[data-verdict="${!step.answer}"]`).tap();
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

test('scene items fit the tablet portrait frame with the hint open', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile-pixel', 'frame is set inside the test');
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));

  await page.setViewportSize(TABLET_PORTRAIT);
  await page.goto('/');
  await waitForStoreBoot(page, { timeout: 120_000 });
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').tap();
  await expect(page.locator('body')).toHaveClass(/playing/);
  await page.evaluate(() => window.__game?.seedStageProgress('field', [1]));
  await page.evaluate(() => window.__game?.seedProgress({ bridgeComplete: true }));

  const measuredSkills: string[] = [];
  const measuredStepKinds = new Set<string>();
  for (const lesson of [44, 51, 69]) {
    await page.locator('#open-lesson').tap();
    await expect(page.locator('#dialog-content')).toContainText('Chọn bài để luyện');
    await waitDialogSettled(page);
    const row = page.locator(`button.lesson-row[data-lesson="${lesson}"]`);
    await row.evaluate((el) => {
      const topic = el.closest('details');
      if (topic) topic.open = true;
      el.scrollIntoView({ block: 'center' });
    });
    await row.tap();
    await page.waitForFunction(() => '__lesson' in window);
    for (let item = 0; item < 10; item++) {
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
        let done = false;
        if (hasScene) {
          const label = `lesson ${lesson} ${state?.skillId}`;
          measuredSkills.push(state?.skillId ?? '?');
          for (const step of steps) measuredStepKinds.add(step.kind);
          await check(page, `${label} asking`);
          await answerWrong(page, steps);
          await page.locator('.daily-hint').tap();
          await expect(page.locator('.daily-hint-area')).toBeVisible();
          await check(page, `${label} hint`);
          // The clock lesson keeps going until a clock scene item; the
          // other two until a number-pad scene item has been measured.
          done =
            lesson === 69
              ? (state?.skillId ?? '').startsWith('clock-')
              : steps.some((step) => step.kind === 'number');
        }
        await solveSteps(page, steps);
        if (done) break;
        const next = page.locator('.daily-next');
        if (await next.isVisible().catch(() => false)) await next.tap();
        else break;
      }
      await waitDialogSettled(page);
    }
    const leave = page.locator('.daily-leave');
    if (await leave.isVisible().catch(() => false)) await leave.tap();
    await page.waitForTimeout(300);
    const close = page.locator('.dialog-close');
    if (await close.isVisible().catch(() => false)) await close.tap();
    await expect(page.locator('#dialog')).not.toHaveAttribute('open', '');
  }

  console.log(`tablet portrait scene skills: ${measuredSkills.join(', ')}`);
  console.log(`tablet portrait scene frames:\n${lines.join('\n')}`);
  expect(measuredSkills.length).toBeGreaterThanOrEqual(3);
  expect(measuredStepKinds.has('number'), 'a number-pad scene item measured').toBe(true);
  expect(failures, 'scene states that scroll or cut the hint off').toEqual([]);
  expect(errors).toEqual([]);
});

// Math items with a scene picture in the lesson dialog must fit their
// frame without scrolling: a geometry, an area-counting and a clock lesson
// each contribute their first scene item, measured asking, with the hint
// open and answered, resized through phone portrait, phone landscape and
// tablet landscape frames in one test on one project, the way the practice
// dialog no-scroll spec resizes. The tablet portrait frame keeps the roomy
// layout untouched, which the last checks pin down. Buttons keep the 44 px
// touch target and the hint, feedback and next button are never cut off.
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
] as const;
const HOME = FRAMES[0];
const TABLET_PORTRAIT = { width: 834, height: 1194 };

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
  itemOverflowX: number;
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
    const watched = content.querySelectorAll('.feedback, .daily-next, .daily-hint-area');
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
    const steps = content.querySelector('.daily-steps');
    return {
      overflowY: content.scrollHeight - content.clientHeight,
      overflowX: content.scrollWidth - content.clientWidth,
      itemOverflowX: steps ? steps.scrollWidth - steps.clientWidth : 0,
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
    lines.push(`${where}: overflow ${m.overflowY}/${m.overflowX} itemX ${m.itemOverflowX}`);
    if (m.overflowY > 1) failures.push(`${where}: scrolls ${m.overflowY} px inside the dialog`);
    if (m.overflowX > 1) failures.push(`${where}: scrolls ${m.overflowX} px sideways`);
    if (m.itemOverflowX > 1)
      failures.push(`${where}: item area scrolls ${m.itemOverflowX} px sideways`);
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

test('scene items in the lesson dialog fit every frame without scrolling', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile-pixel', 'frames are resized inside the test');
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));

  await page.addInitScript((startMs) => {
    Date.now = () => startMs;
  }, new Date(2026, 10, 21, 8, 0, 0).getTime());
  await pinProfileUuid(page, '00000000-0000-4000-8000-000000000808');
  await page.setViewportSize(HOME);
  await page.goto('/');
  await waitForStoreBoot(page, { timeout: 120_000 });
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').tap();
  await expect(page.locator('body')).toHaveClass(/playing/);
  await page.evaluate(() => window.__game?.seedStageProgress('field', [1]));
  await page.evaluate(() => window.__game?.seedProgress({ bridgeComplete: true }));

  // An area-counting lesson, a circle lesson and a clock lesson: the first
  // scene item of each is measured, whatever item the draw puts first.
  const measuredSkills: string[] = [];
  const measuredStepKinds = new Set<string>();
  for (const lesson of [51, 44, 69]) {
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
    let measured = false;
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
        if (hasScene) {
          const label = `lesson ${lesson} ${state?.skillId}`;
          measuredSkills.push(state?.skillId ?? '?');
          for (const step of steps) measuredStepKinds.add(step.kind);
          await checkFrames(page, `${label} asking`);
          await page.locator('.daily-hint').tap();
          await expect(page.locator('.daily-hint-area')).toBeVisible();
          await checkFrames(page, `${label} hint`);
          // Tablet portrait keeps the roomy layout: the eyebrow and badge
          // stay, the title keeps its size and the picture its tall cap.
          await page.setViewportSize(TABLET_PORTRAIT);
          const roomy = await page.evaluate(() => {
            const eyebrow = document.querySelector('.dialog-eyebrow');
            const title = document.getElementById('dialog-title');
            const svg = document.querySelector('.daily-scene svg');
            return {
              eyebrowDisplay: eyebrow ? getComputedStyle(eyebrow).display : 'missing',
              titleFont: title ? getComputedStyle(title).fontSize : 'missing',
              sceneCap: svg ? getComputedStyle(svg).maxHeight : 'missing',
            };
          });
          expect(roomy.eyebrowDisplay, 'tablet portrait eyebrow stays').not.toBe('none');
          expect(roomy.titleFont, 'tablet portrait title size stays').toBe('29px');
          expect(roomy.sceneCap, 'tablet portrait picture cap stays').toBe('453.72px');
          await page.setViewportSize(HOME);
          measured = true;
          // The area lesson keeps going until a number-pad scene item has
          // been measured too: its first scene item may be a choice one.
          if (lesson !== 51 || steps.some((step) => step.kind === 'number')) {
            await solveSteps(page, steps);
            await expect(page.locator('.daily-next')).toBeVisible();
            await checkFrames(page, `lesson ${lesson} ${state?.skillId} answered`);
            await page.locator('.daily-next').tap();
            await waitDialogSettled(page);
            break;
          }
        }
        await solveSteps(page, steps);
        await page.locator('.daily-next').tap();
      }
      await waitDialogSettled(page);
    }
    expect(measured, `lesson ${lesson} has a scene item`).toBe(true);
    const leave = page.locator('.daily-leave');
    if (await leave.isVisible().catch(() => false)) await leave.tap();
    await page.waitForTimeout(300);
    const close = page.locator('.dialog-close');
    if (await close.isVisible().catch(() => false)) await close.tap();
    await expect(page.locator('#dialog')).not.toHaveAttribute('open', '');
  }

  console.log(`scene skills measured: ${measuredSkills.join(', ')}`);
  console.log(`scene dialog frames:\n${lines.join('\n')}`);
  expect(measuredSkills.length).toBeGreaterThanOrEqual(3);
  expect(measuredStepKinds.has('number'), 'a number-pad scene item measured').toBe(true);
  expect(measuredStepKinds.has('choice'), 'a choice scene item measured').toBe(true);
  expect(failures, 'scene states that scroll, shrink a button or cut feedback off').toEqual([]);
  expect(errors).toEqual([]);
});

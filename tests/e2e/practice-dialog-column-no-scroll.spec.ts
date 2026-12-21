// The five-step column item in the lesson dialog must fit upright phone
// frames without scrolling, asking, with the hint open, wrong with the
// hint open, and answered: once answered, every done step stays on the
// card and the next button was cut off on short frames. The item is
// pinned, not drawn: every other skill of its review lesson is seeded
// into the top Leitner box, so the planner deals this unseen skill first,
// and the profile id and day are pinned so the same item is dealt on
// every run. Buttons keep the 44 px touch target, text stays at least
// 13 px, and the hint, feedback and next button are never cut off.
import { type Locator, type Page, test } from '@playwright/test';
import { skillsOfLesson } from '../../src/learning/kntt-lesson-index';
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
] as const;
const HOME = FRAMES[0];

interface Measured {
  overflowY: number;
  overflowX: number;
  itemOverflowX: number;
  smallButtons: string[];
  smallText: string[];
  cutOff: string[];
  parts: string;
}

async function measure(page: Page): Promise<Measured> {
  return page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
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
    const smallText: string[] = [];
    for (const selector of ['.kit-step-card__story', '.kit-step__prompt', '.daily-hint-area']) {
      const el = content.querySelector(selector);
      if (!el || (el.textContent ?? '').trim() === '') continue;
      const size = Number.parseFloat(getComputedStyle(el).fontSize);
      if (size < 13) smallText.push(`${selector} ${size} px`);
    }
    const cutOff: string[] = [];
    for (const el of content.querySelectorAll('.feedback, .daily-next, .daily-hint-area')) {
      const box = el.getBoundingClientRect();
      if (box.width === 0 || box.height === 0) continue;
      if ((el.textContent ?? '').trim() === '' && !el.classList.contains('daily-next')) continue;
      if (box.top < frame.top - 1 || box.bottom > frame.bottom + 1) {
        cutOff.push(
          `${el.className} ${Math.round(box.top)}-${Math.round(box.bottom)} outside ` +
            `${Math.round(frame.top)}-${Math.round(frame.bottom)}`,
        );
      }
    }
    const heightOf = (selector: string) => {
      const el = content.querySelector(selector);
      if (!el) return 0;
      const box = el.getBoundingClientRect();
      return box.height === 0 ? 0 : Math.round(box.height);
    };
    const padKeys = [...content.querySelectorAll('.kit-pad__key')];
    const padRows = new Set(padKeys.map((key) => Math.round(key.getBoundingClientRect().top)));
    const doneSteps = [...content.querySelectorAll('.kit-step--done')].map((el) =>
      Math.round(el.getBoundingClientRect().height),
    );
    const parts = [
      `title ${heightOf('#dialog-title')}`,
      `note ${heightOf('.daily-note')}`,
      `scene ${heightOf('.daily-scene svg')}`,
      `story ${heightOf('.kit-step-card__story')}`,
      `steps ${content.querySelectorAll('.kit-step').length}`,
      `done heights ${doneSteps.join('/') || 'none'}`,
      `pad ${heightOf('.kit-pad')} in ${padRows.size} rows`,
      `hint ${heightOf('.daily-hint-area')}`,
      `feedback ${heightOf('.feedback')}`,
      `footer ${heightOf('.daily-footer')}`,
      `next ${heightOf('.daily-next')}`,
    ].join(', ');
    const steps = content.querySelector('.daily-steps');
    return {
      overflowY: content.scrollHeight - content.clientHeight,
      overflowX: content.scrollWidth - content.clientWidth,
      itemOverflowX: steps ? steps.scrollWidth - steps.clientWidth : 0,
      smallButtons,
      smallText,
      cutOff,
      parts,
    };
  });
}

const failures: string[] = [];
const lines: string[] = [];

async function checkFrames(page: Page, state: string): Promise<void> {
  for (const frame of FRAMES) {
    await page.setViewportSize(frame);
    const m = await measure(page);
    const where = `${state} ${frame.width}x${frame.height}`;
    lines.push(
      `${where}: overflow ${m.overflowY}/${m.overflowX} itemX ${m.itemOverflowX}; ${m.parts}`,
    );
    if (m.overflowY > 1) failures.push(`${where}: scrolls ${m.overflowY} px inside the dialog`);
    if (m.overflowX > 1) failures.push(`${where}: scrolls ${m.overflowX} px sideways`);
    if (m.itemOverflowX > 1)
      failures.push(`${where}: item area scrolls ${m.itemOverflowX} px sideways`);
    for (const small of m.smallButtons) failures.push(`${where}: button under 44 px: ${small}`);
    for (const small of m.smallText) failures.push(`${where}: text under 13 px: ${small}`);
    for (const cut of m.cutOff) failures.push(`${where}: cut off: ${cut}`);
  }
  await page.setViewportSize(HOME);
}

async function typeNumber(pad: Locator, value: number): Promise<void> {
  for (const digit of String(value))
    await pad.getByRole('button', { name: digit, exact: true }).tap();
  await pad.getByRole('button', { name: 'Xong' }).tap();
}

test('the five-step column item fits upright phones with the hint open and answered', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile-pixel', 'frames are resized inside the test');
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.addInitScript((startMs) => {
    Date.now = () => startMs;
  }, new Date(2026, 10, 21, 8, 0, 0).getTime());
  await pinProfileUuid(page, '00000000-0000-4000-8000-000000003758');
  await page.setViewportSize(HOME);
  await page.goto('/');
  await waitForStoreBoot(page, { timeout: 120_000 });
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').tap();
  await expect(page.locator('body')).toHaveClass(/playing/);
  await page.evaluate(() => window.__game?.seedStageProgress('field', [1]));
  await page.evaluate(() => window.__game?.seedProgress({ bridgeComplete: true }));
  const otherKeys = skillsOfLesson(44).filter((key) => key !== 'sk:add-sub-column');
  await page.evaluate((keys) => {
    const stats: Record<string, { box: number }> = {};
    for (const key of keys) stats[key] = { box: 5 };
    return window.__game?.seedFactStats(stats);
  }, otherKeys);
  await page.locator('#open-lesson').tap();
  await expect(page.locator('#dialog-content')).toContainText('Chọn bài để luyện');
  await waitDialogSettled(page);
  const row = page.locator('button.lesson-row[data-lesson="44"]');
  await row.evaluate((el) => {
    const topic = el.closest('details');
    if (topic) topic.open = true;
    el.scrollIntoView({ block: 'center' });
  });
  await row.tap();
  await page.waitForFunction(() => '__lesson' in window);
  await waitDialogSettled(page);

  const state = await page.evaluate(() => window.__lesson?.state());
  expect(state?.skillId, 'the pinned item is the column skill').toBe('add-sub-column');
  const steps = await page.evaluate(() => window.__lesson?.steps());
  if (!steps || steps.length !== 5) throw new Error(`expected five steps, got ${steps?.length}`);
  const padOf = (i: number) =>
    page.locator('#dialog-content .daily-steps .kit-step').nth(i).locator('.kit-pad');

  await checkFrames(page, 'asking');
  await page.locator('.daily-hint').tap();
  await expect(page.locator('.daily-hint-area')).toBeVisible();
  await checkFrames(page, 'hint');
  const first = steps[0] as { kind: 'number'; answer: number };
  await typeNumber(padOf(0), first.answer + 1);
  await expect(page.locator('#dialog-content .feedback')).toBeVisible();
  await expect(page.locator('.daily-hint-area')).toBeVisible();
  await checkFrames(page, 'wrong with hint');
  for (let i = 0; i < 6; i++) await padOf(0).locator('.kit-pad__key', { hasText: '⌫' }).tap();
  for (const [i, step] of steps.entries()) {
    if (step.kind === 'number') await typeNumber(padOf(i), step.answer);
    else if (step.kind === 'choice')
      await page
        .locator('#dialog-content .daily-steps .kit-step')
        .nth(i)
        .locator('.kit-choices')
        .getByRole('button', { name: step.label, exact: true })
        .tap();
    else throw new Error(`unexpected step kind ${step.kind}`);
    await waitDialogSettled(page);
  }
  await expect(page.locator('.daily-next')).toBeVisible();
  await checkFrames(page, 'answered');

  console.log(`column dialog frames:\n${lines.join('\n')}`);
  expect(failures, 'column states that scroll, shrink a button or cut feedback off').toEqual([]);
  expect(errors).toEqual([]);
});

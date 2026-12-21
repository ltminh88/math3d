// The heaviest scene items in the lesson dialog must fit short upright
// phones without scrolling, wrong with the hint open and answered: a
// nine-step column subtraction, the tier-3 area items, an area-equal item,
// a polyline item from its own lesson and a tier-3 radius item all ran
// 23-80 px past 375x667, 390x664 or 360x740 and cut the hint, leave or
// next button off. Each item is pinned, not drawn: the other skills of
// its lesson sit in the top Leitner box, the target in the box of its
// tier (seeded a day earlier, so a tier-3 target is dealt first), and
// the profile id, day and attempt count fix the same scene variant on
// every run. Buttons keep 44 px, text stays at least 13 px.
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
  { width: 375, height: 667 },
  { width: 390, height: 664 },
  { width: 360, height: 740 },
] as const;
const HOME = FRAMES[0];
const DAY_MS = new Date(2026, 10, 21, 8, 0, 0).getTime();

interface Case {
  skill: string;
  lesson: number;
  box: number;
  attempts: number;
  steps: number;
  uuid: string;
}

// Attempt counts re-roll the draw to the scene variant with the most
// steps (the nine-step column, the three-step area items).
const CASES: Case[] = [
  {
    skill: 'sub-5digit',
    lesson: 64,
    box: 3,
    attempts: 8,
    steps: 9,
    uuid: '00000000-0000-4000-8000-000000009064',
  },
  {
    skill: 'meas-area-square',
    lesson: 52,
    box: 5,
    attempts: 9,
    steps: 3,
    uuid: '00000000-0000-4000-8000-000000009152',
  },
  {
    skill: 'meas-area-rect',
    lesson: 52,
    box: 5,
    attempts: 4,
    steps: 3,
    uuid: '00000000-0000-4000-8000-000000009252',
  },
  {
    skill: 'meas-area-equal',
    lesson: 51,
    box: 3,
    attempts: 7,
    steps: 1,
    uuid: '00000000-0000-4000-8000-000000009051',
  },
  {
    skill: 'geo-polyline-length',
    lesson: 7,
    box: 3,
    attempts: 43,
    steps: 1,
    uuid: '00000000-0000-4000-8000-000000009007',
  },
  {
    skill: 'geo-radius-diameter',
    lesson: 17,
    box: 5,
    attempts: 11,
    steps: 2,
    uuid: '00000000-0000-4000-8000-000000009017',
  },
];

type PlannedStep =
  | { kind: 'number'; answer: number }
  | { kind: 'choice'; label: string }
  | { kind: 'verdict'; answer: boolean };

async function measure(page: Page) {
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
      if (box.width < 44 || box.height < 44)
        smallButtons.push(`${button.className} ${Math.round(box.width)}x${Math.round(box.height)}`);
    }
    const smallText: string[] = [];
    for (const selector of ['.kit-step-card__story', '.kit-step__prompt', '.daily-hint-area']) {
      const el = content.querySelector(selector);
      if (!el || (el.textContent ?? '').trim() === '') continue;
      const size = Number.parseFloat(getComputedStyle(el).fontSize);
      if (size < 13) smallText.push(`${selector} ${size} px`);
    }
    const cutOff: string[] = [];
    const cutSelectors = '.feedback, .daily-next, .daily-hint-area, .daily-hint, .daily-leave';
    for (const el of content.querySelectorAll(cutSelectors)) {
      const box = el.getBoundingClientRect();
      if (box.width === 0 || box.height === 0) continue;
      if ((el.textContent ?? '').trim() === '') continue;
      if (box.top < frame.top - 1 || box.bottom > frame.bottom + 1)
        cutOff.push(
          `${el.className} ${Math.round(box.top)}-${Math.round(box.bottom)} outside ` +
            `${Math.round(frame.top)}-${Math.round(frame.bottom)}`,
        );
    }
    const heightOf = (selector: string) => {
      const el = content.querySelector(selector);
      return el ? Math.round(el.getBoundingClientRect().height) : 0;
    };
    const done = [...content.querySelectorAll('.kit-step--done')].map((el) =>
      Math.round(el.getBoundingClientRect().height),
    );
    return {
      overflowY: content.scrollHeight - content.clientHeight,
      overflowX: content.scrollWidth - content.clientWidth,
      smallButtons,
      smallText,
      cutOff,
      parts:
        `scene ${heightOf('.daily-scene svg')}, story ${heightOf('.kit-step-card__story')}, ` +
        `steps ${heightOf('.daily-steps')}, done ${done.join('/') || 'none'}, ` +
        `hint ${heightOf('.daily-hint-area')}, feedback ${heightOf('.feedback')}, ` +
        `footer ${heightOf('.daily-footer')}, next ${heightOf('.daily-next')}`,
    };
  });
}

async function typeNumber(pad: Locator, value: number): Promise<void> {
  for (const digit of String(value))
    await pad.getByRole('button', { name: digit, exact: true }).tap();
  await pad.getByRole('button', { name: 'Xong' }).tap();
}

for (const item of CASES) {
  test(`${item.skill} fits short upright phones wrong with hint and answered`, async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'mobile-pixel', 'frames are resized inside the test');
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    await page.addInitScript((startMs) => {
      Date.now = () => startMs;
    }, DAY_MS);
    await pinProfileUuid(page, item.uuid);
    await page.setViewportSize(HOME);
    await page.goto('/');
    await waitForStoreBoot(page, { timeout: 120_000 });
    await page.waitForFunction(() => '__game' in window);
    await page.locator('#play').tap();
    await expect(page.locator('body')).toHaveClass(/playing/);
    await page.evaluate(() => window.__game?.seedStageProgress('field', [1]));
    await page.evaluate(() => window.__game?.seedProgress({ bridgeComplete: true }));
    const others = skillsOfLesson(item.lesson).filter((key) => key !== `sk:${item.skill}`);
    await page.evaluate(
      ({ skill, box, attempts, dayMs }) => {
        Date.now = () => dayMs - 86_400_000;
        return window.__game?.seedFactStats({ [`sk:${skill}`]: { box, attempts } });
      },
      { skill: item.skill, box: item.box, attempts: item.attempts, dayMs: DAY_MS },
    );
    await page.evaluate(
      ({ keys, dayMs }) => {
        Date.now = () => dayMs;
        const stats: Record<string, { box: number }> = {};
        for (const key of keys) stats[key] = { box: 5 };
        return window.__game?.seedFactStats(stats);
      },
      { keys: others, dayMs: DAY_MS },
    );
    await page.locator('#open-lesson').tap();
    await expect(page.locator('#dialog-content')).toContainText('Chọn bài để luyện');
    await waitDialogSettled(page);
    const row = page.locator(`button.lesson-row[data-lesson="${item.lesson}"]`);
    await row.evaluate((el) => {
      const topic = el.closest('details');
      if (topic) topic.open = true;
      el.scrollIntoView({ block: 'center' });
    });
    await row.tap();
    await page.waitForFunction(() => '__lesson' in window);
    await waitDialogSettled(page);

    const state = await page.evaluate(() => window.__lesson?.state());
    expect(state?.skillId, 'the pinned item is dealt first').toBe(item.skill);
    const steps = (await page.evaluate(() => window.__lesson?.steps())) as PlannedStep[] | null;
    if (!steps || steps.length !== item.steps)
      throw new Error(`expected ${item.steps} steps, got ${steps?.length}`);
    await expect(page.locator('.daily-scene svg')).toBeVisible();
    const stepAt = (i: number) => page.locator('#dialog-content .daily-steps .kit-step').nth(i);

    const failures: string[] = [];
    const lines: string[] = [];
    const checkFrames = async (label: string) => {
      for (const frame of FRAMES) {
        await page.setViewportSize(frame);
        const m = await measure(page);
        const where = `${label} ${frame.width}x${frame.height}`;
        lines.push(`${where}: overflow ${m.overflowY}/${m.overflowX}; ${m.parts}`);
        // The tall frame keeps its roomy layout (the nine done steps scroll
        // there by design); only the short frames must fit.
        if (frame.height > 799) continue;
        if (m.overflowY > 1) failures.push(`${where}: scrolls ${m.overflowY} px`);
        if (m.overflowX > 1) failures.push(`${where}: scrolls ${m.overflowX} px sideways`);
        for (const small of m.smallButtons) failures.push(`${where}: button under 44 px: ${small}`);
        for (const small of m.smallText) failures.push(`${where}: text under 13 px: ${small}`);
        for (const cut of m.cutOff) failures.push(`${where}: cut off: ${cut}`);
      }
      await page.setViewportSize(HOME);
    };

    await checkFrames('asking');
    await page.locator('.daily-hint').tap();
    await expect(page.locator('.daily-hint-area')).toBeVisible();
    await checkFrames('hint');
    const first = steps[0];
    if (first?.kind === 'number') {
      await typeNumber(stepAt(0).locator('.kit-pad'), first.answer + 1);
      await expect(page.locator('#dialog-content .feedback')).toBeVisible();
      await expect(page.locator('.daily-hint-area')).toBeVisible();
      await checkFrames('wrong with hint');
      for (let i = 0; i < 6; i++) await stepAt(0).locator('.kit-pad__key', { hasText: '⌫' }).tap();
    }
    for (const [i, step] of steps.entries()) {
      if (step.kind === 'number') await typeNumber(stepAt(i).locator('.kit-pad'), step.answer);
      else if (step.kind === 'choice')
        await stepAt(i)
          .locator('.kit-choices')
          .getByRole('button', { name: step.label, exact: true })
          .tap();
      else await stepAt(i).locator(`[data-verdict="${step.answer}"]`).tap();
      await waitDialogSettled(page);
    }
    await expect(page.locator('.daily-next')).toBeVisible();
    await checkFrames('answered');

    console.log(`${item.skill} dialog frames:\n${lines.join('\n')}`);
    expect(failures, 'states that scroll, shrink a button or cut a row off').toEqual([]);
    expect(errors).toEqual([]);
  });
}

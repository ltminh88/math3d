// On a short landscape phone the steps area scrolls inside the dialog
// while the hint, leave and next buttons stay pinned. A new step used to
// appear below the steps area's lower edge with its number pad and done
// button out of sight, and nothing scrolled to it: a young child could
// think the item was finished. The steps area must scroll itself so the
// current step shows whole after every answered step, without the spec
// scrolling anything. Both items are pinned, not drawn: the other skills
// of the lesson sit in the top Leitner box, the target in the box of its
// tier (seeded a day earlier, so a tier-3 target is dealt first), and the
// profile id, day and attempt count fix the same variant on every run.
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

const LANDSCAPE = { width: 740, height: 360 };
const HOME = { width: 412, height: 839 };
const DAY_MS = new Date(2026, 10, 21, 8, 0, 0).getTime();

interface Case {
  skill: string;
  lesson: number;
  box: number;
  attempts: number;
  steps: number;
  uuid: string;
}

const CASES: Case[] = [
  {
    skill: 'add-5digit',
    lesson: 63,
    box: 3,
    attempts: 2,
    steps: 9,
    uuid: '00000000-0000-4000-8000-000000009063',
  },
  {
    skill: 'meas-area-square',
    lesson: 52,
    box: 5,
    attempts: 9,
    steps: 3,
    uuid: '00000000-0000-4000-8000-000000009152',
  },
];

type PlannedStep =
  | { kind: 'number'; answer: number }
  | { kind: 'choice'; label: string }
  | { kind: 'verdict'; answer: boolean };

interface StepView {
  hiddenAbove: number;
  hiddenBelow: number;
  doneHiddenBelow: number;
  hostScrollTop: number;
  hostOverflow: number;
  dialogScrollTop: number;
}

/** How much of step `index` (and its done button) sits outside the steps area. */
async function stepView(page: Page, index: number): Promise<StepView> {
  return page.evaluate((i) => {
    const host = document.querySelector('#dialog-content .daily-steps') as HTMLElement;
    const row = host.querySelectorAll('.kit-step')[i] as HTMLElement;
    const hostBox = host.getBoundingClientRect();
    const rowBox = row.getBoundingClientRect();
    const done = [...row.querySelectorAll('button')].find(
      (b) => (b.textContent ?? '').trim() === 'Xong',
    );
    const doneBox = done?.getBoundingClientRect();
    return {
      hiddenAbove: Math.max(0, Math.round(hostBox.top - rowBox.top)),
      hiddenBelow: Math.max(0, Math.round(rowBox.bottom - hostBox.bottom)),
      doneHiddenBelow: doneBox ? Math.max(0, Math.round(doneBox.bottom - hostBox.bottom)) : 0,
      hostScrollTop: Math.round(host.scrollTop),
      hostOverflow: host.scrollHeight - host.clientHeight,
      dialogScrollTop: Math.round(
        (document.getElementById('dialog-content') as HTMLElement).scrollTop,
      ),
    };
  }, index);
}

async function typeNumber(pad: Locator, value: number): Promise<void> {
  for (const digit of String(value))
    await pad.getByRole('button', { name: digit, exact: true }).tap();
  await pad.getByRole('button', { name: 'Xong' }).tap();
}

for (const item of CASES) {
  test(`${item.skill} current step scrolls into view at 740x360`, async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'mobile-pixel', 'frame is resized inside the test');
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
    await page.setViewportSize(LANDSCAPE);
    await waitDialogSettled(page);
    const stepAt = (i: number) => page.locator('#dialog-content .daily-steps .kit-step').nth(i);

    const failures: string[] = [];
    const lines: string[] = [];
    // After a step is answered the next one must end up whole inside the
    // steps area on its own; poll while a smooth scroll is still moving.
    const checkStep = async (index: number) => {
      let view = await stepView(page, index);
      await expect
        .poll(
          async () => {
            view = await stepView(page, index);
            return view.hiddenAbove + view.hiddenBelow + view.doneHiddenBelow;
          },
          { timeout: 3_000 },
        )
        .toBe(0)
        .catch(() => {});
      lines.push(
        `step ${index + 1}/${steps.length}: hidden ${view.hiddenAbove} above, ` +
          `${view.hiddenBelow} below, done ${view.doneHiddenBelow} below; ` +
          `host scrollTop ${view.hostScrollTop}, overflow ${view.hostOverflow}, ` +
          `dialog scrollTop ${view.dialogScrollTop}`,
      );
      if (view.hiddenAbove > 1 || view.hiddenBelow > 1 || view.doneHiddenBelow > 1)
        failures.push(
          `step ${index + 1} hidden ${view.hiddenAbove} above / ${view.hiddenBelow} below, ` +
            `done button ${view.doneHiddenBelow} below the steps area`,
        );
      if (view.dialogScrollTop !== 0)
        failures.push(`step ${index + 1}: the dialog scrolled (${view.dialogScrollTop} px)`);
    };

    await checkStep(0);
    for (const [i, step] of steps.entries()) {
      if (step.kind === 'number') await typeNumber(stepAt(i).locator('.kit-pad'), step.answer);
      else if (step.kind === 'choice')
        await stepAt(i)
          .locator('.kit-choices')
          .getByRole('button', { name: step.label, exact: true })
          .tap();
      else await stepAt(i).locator(`[data-verdict="${step.answer}"]`).tap();
      await waitDialogSettled(page);
      if (i + 1 < steps.length) await checkStep(i + 1);
    }
    await expect(page.locator('.daily-next')).toBeVisible();

    console.log(`${item.skill} step visibility at 740x360:\n${lines.join('\n')}`);
    expect(failures, 'current steps left outside the steps area').toEqual([]);
    expect(errors).toEqual([]);
  });
}

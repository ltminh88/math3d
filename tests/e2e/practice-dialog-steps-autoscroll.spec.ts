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
const FRAMES = [LANDSCAPE, { width: 667, height: 375 }, { width: 844, height: 390 }];
const HOME = { width: 412, height: 839 };
const DAY_MS = new Date(2026, 10, 21, 8, 0, 0).getTime();

interface Case {
  skill: string;
  lesson: number;
  box: number;
  attempts: number;
  steps: number;
  middle: number;
  uuid: string;
  /** False for items with no scene picture above the steps. */
  scene?: boolean;
}

const CASES: Case[] = [
  {
    skill: 'add-5digit',
    lesson: 63,
    box: 3,
    attempts: 2,
    steps: 9,
    middle: 2,
    uuid: '00000000-0000-4000-8000-000000009063',
  },
  {
    skill: 'meas-area-square',
    lesson: 52,
    box: 5,
    attempts: 9,
    steps: 3,
    middle: 1,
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
  doneVisible: number;
  doneCenterHit: boolean;
  hostScrollTop: number;
  hostOverflow: number;
  hostOverflowX: number;
  dialogScrollTop: number;
}

/** How much of step `index` (and its done key) sits outside the steps area. */
async function stepView(page: Page, index: number, expectDone: boolean): Promise<StepView> {
  return page.evaluate(
    ({ i, expectDone: wantDone }) => {
      const host = document.querySelector('#dialog-content .daily-steps') as HTMLElement;
      const row = host.querySelectorAll('.kit-step')[i] as HTMLElement;
      const hostBox = host.getBoundingClientRect();
      const rowBox = row.getBoundingClientRect();
      // The done key shows a tick; its accessible name is the aria-label.
      const done = row.querySelector('.kit-pad__key--ok') as HTMLElement | null;
      if (wantDone && !done) throw new Error(`step ${i + 1} is a number step with no done key`);
      const doneBox = done?.getBoundingClientRect();
      const centerHit = doneBox
        ? document.elementFromPoint(
            doneBox.left + doneBox.width / 2,
            doneBox.top + doneBox.height / 2,
          ) === done
        : false;
      return {
        hiddenAbove: Math.max(0, Math.round(hostBox.top - rowBox.top)),
        hiddenBelow: Math.max(0, Math.round(rowBox.bottom - hostBox.bottom)),
        doneHiddenBelow: doneBox ? Math.max(0, Math.round(doneBox.bottom - hostBox.bottom)) : 0,
        doneVisible: doneBox
          ? Math.max(
              0,
              Math.round(
                Math.min(doneBox.bottom, hostBox.bottom) - Math.max(doneBox.top, hostBox.top),
              ),
            )
          : 0,
        doneCenterHit: centerHit,
        hostScrollTop: Math.round(host.scrollTop),
        hostOverflow: host.scrollHeight - host.clientHeight,
        hostOverflowX: host.scrollWidth - host.clientWidth,
        dialogScrollTop: Math.round(
          (document.getElementById('dialog-content') as HTMLElement).scrollTop,
        ),
      };
    },
    { i: index, expectDone },
  );
}

async function typeNumber(pad: Locator, value: number): Promise<void> {
  for (const digit of String(value))
    await pad.getByRole('button', { name: digit, exact: true }).tap();
  await pad.getByRole('button', { name: 'Xong' }).tap();
}

const stepAt = (page: Page, i: number) =>
  page.locator('#dialog-content .daily-steps .kit-step').nth(i);

/** Opens the pinned item in lesson review at the given landscape frame. */
async function openItem(
  page: Page,
  item: Case,
  frame: { width: number; height: number },
): Promise<PlannedStep[]> {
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
  if (item.scene !== false) await expect(page.locator('.daily-scene svg')).toBeVisible();
  await page.setViewportSize(frame);
  await waitDialogSettled(page);
  return steps;
}

async function answerStep(page: Page, index: number, step: PlannedStep): Promise<void> {
  if (step.kind === 'number')
    await typeNumber(stepAt(page, index).locator('.kit-pad'), step.answer);
  else if (step.kind === 'choice')
    await stepAt(page, index)
      .locator('.kit-choices')
      .getByRole('button', { name: step.label, exact: true })
      .tap();
  else await stepAt(page, index).locator(`[data-verdict="${step.answer}"]`).tap();
  await waitDialogSettled(page);
}

/**
 * Polls while a smooth scroll is still moving, then records how step
 * `index` ended up: whole inside the steps area, done key centre
 * tappable, no sideways scroll, dialog itself unmoved.
 */
async function checkStep(
  page: Page,
  steps: PlannedStep[],
  index: number,
  label: string,
  failures: string[],
  lines: string[],
  // With the hint open the area can be shorter than the step itself, so
  // only the done key must show whole there, not the prompt's top.
  whole = true,
): Promise<void> {
  const expectDone = steps[index]?.kind === 'number';
  let view = await stepView(page, index, expectDone);
  await expect
    .poll(
      async () => {
        view = await stepView(page, index, expectDone);
        return (
          (whole ? view.hiddenAbove + view.hiddenBelow : 0) +
          view.doneHiddenBelow +
          view.hostOverflowX +
          (expectDone && !view.doneCenterHit ? 100 : 0)
        );
      },
      { timeout: 3_000 },
    )
    .toBe(0)
    .catch(() => {});
  lines.push(
    `${label} step ${index + 1}/${steps.length}: hidden ${view.hiddenAbove} above, ` +
      `${view.hiddenBelow} below, done ${view.doneHiddenBelow} below ` +
      `(${view.doneVisible} px showing, centre ${view.doneCenterHit ? 'hit' : 'missed'}); ` +
      `host scrollTop ${view.hostScrollTop}, overflow ${view.hostOverflow} down / ` +
      `${view.hostOverflowX} across, dialog scrollTop ${view.dialogScrollTop}`,
  );
  if ((whole && (view.hiddenAbove > 1 || view.hiddenBelow > 1)) || view.doneHiddenBelow > 1)
    failures.push(
      `${label} step ${index + 1} hidden ${view.hiddenAbove} above / ${view.hiddenBelow} below, ` +
        `done key ${view.doneHiddenBelow} below the steps area`,
    );
  if (expectDone && !view.doneCenterHit)
    failures.push(`${label} step ${index + 1}: done key centre is not tappable`);
  if (view.hostOverflowX > 1)
    failures.push(
      `${label} step ${index + 1}: steps area scrolls sideways ${view.hostOverflowX} px`,
    );
  if (view.dialogScrollTop !== 0)
    failures.push(`${label} step ${index + 1}: the dialog scrolled (${view.dialogScrollTop} px)`);
}

for (const item of CASES) {
  test(`${item.skill} current step scrolls into view at 740x360`, async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'mobile-pixel', 'frame is resized inside the test');
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    const steps = await openItem(page, item, LANDSCAPE);
    const failures: string[] = [];
    const lines: string[] = [];
    await checkStep(page, steps, 0, '740x360', failures, lines);
    for (const [i, step] of steps.entries()) {
      await answerStep(page, i, step);
      if (i + 1 < steps.length) await checkStep(page, steps, i + 1, '740x360', failures, lines);
    }
    await expect(page.locator('.daily-next')).toBeVisible();
    console.log(`${item.skill} step visibility at 740x360:\n${lines.join('\n')}`);
    expect(failures, 'current steps left outside the steps area').toEqual([]);
    expect(errors).toEqual([]);
  });

  // A wrong answer and then the hint both shrink the steps area after the
  // step was revealed flush with its lower edge; the done key must come
  // back into sight on its own at every landscape phone frame.
  for (const frame of FRAMES) {
    const label = `${frame.width}x${frame.height}`;
    test(`${item.skill} done key stays tappable wrong and hinted at ${label}`, async ({
      page,
    }, testInfo) => {
      test.skip(testInfo.project.name !== 'mobile-pixel', 'frame is resized inside the test');
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(String(e)));
      const steps = await openItem(page, item, frame);
      const failures: string[] = [];
      const lines: string[] = [];
      for (let i = 0; i < item.middle; i++) await answerStep(page, i, steps[i] as PlannedStep);
      const middle = steps[item.middle] as PlannedStep;
      if (middle.kind !== 'number') throw new Error('the middle step must take a number');
      await typeNumber(stepAt(page, item.middle).locator('.kit-pad'), middle.answer + 1);
      await waitDialogSettled(page);
      await checkStep(page, steps, item.middle, `${label} wrong`, failures, lines, false);
      await page.locator('.daily-hint').tap();
      await waitDialogSettled(page);
      await expect(page.locator('.daily-hint-area')).toBeVisible();
      await checkStep(page, steps, item.middle, `${label} hint`, failures, lines, false);
      if (item.skill === 'meas-area-square') {
        // Wrong again with the hint open: revealing must not bounce the
        // step back up and clip the done key it just brought into sight,
        // not even for the length of a smooth scroll. Sample the steps
        // area's scrollTop through the whole answer to catch the bounce.
        const before = (await stepView(page, item.middle, true)).hostScrollTop;
        await page.evaluate(() => {
          const host = document.querySelector('#dialog-content .daily-steps') as HTMLElement;
          const samples: number[] = [];
          (window as unknown as { __scrollSamples: number[] }).__scrollSamples = samples;
          const timer = setInterval(() => samples.push(host.scrollTop), 16);
          setTimeout(() => clearInterval(timer), 4_000);
        });
        await typeNumber(stepAt(page, item.middle).locator('.kit-pad'), middle.answer + 1);
        await waitDialogSettled(page);
        await checkStep(page, steps, item.middle, `${label} wrong again`, failures, lines, false);
        const samples = await page.evaluate(
          () => (window as unknown as { __scrollSamples: number[] }).__scrollSamples,
        );
        const drift = Math.max(...samples.map((top) => Math.abs(top - before)));
        lines.push(
          `${label} wrong again: scrollTop sampled ${samples.length} times, ` +
            `drifted ${Math.round(drift)} px from ${before}`,
        );
        if (drift > 1)
          failures.push(
            `${label} wrong again: steps area bounced ${Math.round(drift)} px ` +
              `from scrollTop ${before}`,
          );
      }
      console.log(`${item.skill} done key at ${label}:\n${lines.join('\n')}`);
      expect(failures, 'done key left outside the steps area').toEqual([]);
      expect(errors).toEqual([]);
    });
  }
}

// A step much taller than the landscape steps area (setting a clock:
// about 290 px of step in about 227 px of area at 740x360) must keep its
// prompt in sight. Bottom-aligning it on rotation or on the address-bar
// resize scrolls the prompt clean out of the area while the child reads.
const TALL: Case = {
  skill: 'time-set-clock',
  lesson: 66,
  box: 3,
  attempts: 2,
  steps: 1,
  middle: 0,
  uuid: '00000000-0000-4000-8000-000000009066',
  scene: false,
};

interface PromptView {
  promptHiddenAbove: number;
  promptHiddenBelow: number;
  rowHeight: number;
  hostHeight: number;
  hostScrollTop: number;
  dialogScrollTop: number;
}

async function promptView(page: Page): Promise<PromptView> {
  return page.evaluate(() => {
    const host = document.querySelector('#dialog-content .daily-steps') as HTMLElement;
    const row = host.querySelector('.kit-step') as HTMLElement;
    const prompt = row.querySelector('.kit-step__prompt') as HTMLElement;
    const hostBox = host.getBoundingClientRect();
    const promptBox = prompt.getBoundingClientRect();
    return {
      promptHiddenAbove: Math.max(0, Math.round(hostBox.top - promptBox.top)),
      promptHiddenBelow: Math.max(0, Math.round(promptBox.bottom - hostBox.bottom)),
      rowHeight: Math.round(row.getBoundingClientRect().height),
      hostHeight: Math.round(hostBox.height),
      hostScrollTop: Math.round(host.scrollTop),
      dialogScrollTop: Math.round(
        (document.getElementById('dialog-content') as HTMLElement).scrollTop,
      ),
    };
  });
}

test('time-set-clock prompt stays in sight rotated to 740x360', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile-pixel', 'frame is resized inside the test');
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await openItem(page, TALL, HOME);
  // The clock step now fits this area: hold it at the height it had here.
  await page.addStyleTag({ content: '#dialog-content .kit-step { min-height: 290px }' });
  const failures: string[] = [];
  const lines: string[] = [];
  const checkPrompt = async (label: string): Promise<void> => {
    let view = await promptView(page);
    await expect
      .poll(
        async () => {
          view = await promptView(page);
          return view.promptHiddenAbove + view.promptHiddenBelow;
        },
        { timeout: 3_000 },
      )
      .toBe(0)
      .catch(() => {});
    lines.push(
      `${label}: prompt hidden ${view.promptHiddenAbove} above, ${view.promptHiddenBelow} below; ` +
        `step ${view.rowHeight} px in ${view.hostHeight} px area, host scrollTop ` +
        `${view.hostScrollTop}, dialog scrollTop ${view.dialogScrollTop}`,
    );
    if (view.promptHiddenAbove > 1 || view.promptHiddenBelow > 1)
      failures.push(
        `${label}: prompt hidden ${view.promptHiddenAbove} above / ${view.promptHiddenBelow} below`,
      );
    if (view.dialogScrollTop !== 0)
      failures.push(`${label}: the dialog scrolled (${view.dialogScrollTop} px)`);
  };
  await checkPrompt('412x839 upright');
  await page.setViewportSize(LANDSCAPE);
  await waitDialogSettled(page);
  const rotated = await promptView(page);
  if (rotated.rowHeight - rotated.hostHeight <= 12)
    throw new Error(
      `pinned step is not much taller than the area: ${rotated.rowHeight} vs ${rotated.hostHeight}`,
    );
  await checkPrompt('740x360 rotated');
  // The address bar collapsing fires another resize with a taller frame;
  // the prompt the child is reading must not scroll away then either.
  await page.setViewportSize({ width: 740, height: 372 });
  await waitDialogSettled(page);
  await checkPrompt('740x372 address bar collapsed');
  await page.setViewportSize(LANDSCAPE);
  await waitDialogSettled(page);
  await checkPrompt('740x360 address bar back');
  console.log(`time-set-clock prompt visibility:\n${lines.join('\n')}`);
  expect(failures, 'prompt left outside the steps area').toEqual([]);
  expect(errors).toEqual([]);
});

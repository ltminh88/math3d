// A picture question in the practice dialog keeps its picture, its words and the step in hand
// in sight, whatever the child has just done: asked for hints, answered wrong, finished.
// Upright the picture takes the room the rest leaves, so nothing scrolls; sideways and on wide
// screens it stands beside the steps, and only the list of steps may scroll.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitDialogSettled } from './legacy-live-save-fixtures';
import { type QuestionState, questionStates } from './practice-question-states';
import { GRADE3_NAME, openAs } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });

test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'every frame is set by hand');
});

interface Frame {
  width: number;
  height: number;
}
const UPRIGHT: Frame[] = [
  { width: 360, height: 640 },
  { width: 375, height: 667 },
  { width: 390, height: 844 },
  { width: 412, height: 915 },
  { width: 768, height: 1024 },
  { width: 834, height: 1194 },
];
const PHONE_SIDEWAYS: Frame[] = [
  { width: 667, height: 375 },
  { width: 740, height: 360 },
  { width: 844, height: 390 },
  { width: 932, height: 430 },
];
const WIDE: Frame[] = [
  { width: 1024, height: 768 },
  { width: 1194, height: 834 },
  { width: 1280, height: 720 },
  { width: 1440, height: 900 },
];

/** Opens one picture question, so the dialog has finished growing before the first look. */
async function openDialogOnce(page: Page): Promise<void> {
  await page.evaluate(() => window.__game?.openPracticeItem('meas-area-count', 1, 1));
  await waitDialogSettled(page);
}

/** The worst few, so a failure says where to look instead of printing hundreds of states. */
function worst(
  states: readonly QuestionState[],
  frame: Frame,
  what: string,
  size: (state: QuestionState) => number,
): string[] {
  const at = `${frame.width}x${frame.height}`;
  const bad = states.filter((state) => size(state) > 0).sort((a, b) => size(b) - size(a));
  return bad
    .slice(0, 3)
    .map((s) => `${at} ${s.name}: ${what} ${size(s).toFixed(1)} px (${bad.length} states)`);
}

const over = (value: number, allowed = 2) => (value > allowed ? value : 0);

/** Fonts wrap a little differently from one system to the next, and the lowest phones have no
    room to spare for the line that may bring. */
const oneLine = (frame: Frame) => (frame.height < 380 ? 24 : 2);

async function faults(page: Page, frame: Frame, upright: boolean, english = false) {
  await page.setViewportSize(frame);
  const states = await questionStates(page, 'with a picture');
  expect(states.length, 'states looked at').toBeGreaterThan(1000);
  // Under a hint and a wrong answer the picture may shrink to its least size for a while.
  const readable = (state: QuestionState) => (state.asking ? 7 : english ? 0 : 5.5);
  return [
    ...worst(states, frame, 'the dialog scrolls', (s) => over(s.dialog)),
    ...worst(states, frame, 'the question scrolls', (s) => over(s.question)),
    ...worst(states, frame, 'the steps scroll', (s) => (upright ? over(s.steps) : 0)),
    ...worst(states, frame, 'the step in hand is taller than its room by', (s) =>
      over(s.stepTooTall, oneLine(frame)),
    ),
    ...worst(states, frame, 'the close button covers words by', (s) => over(s.underClose, 3)),
    ...worst(states, frame, 'the way onward covers "stop" by', (s) => s.nextOverStop),
    ...worst(states, frame, 'an answer stands below its tick by', (s) =>
      over(s.answerUnderTick, 8),
    ),
    ...worst(states, frame, 'a label is too small by', (s) => readable(s) - s.smallestLabel),
  ];
}

for (const [name, frames, upright] of [
  ['upright phones and tablets show all of it without scrolling', UPRIGHT, true],
  ['phones held sideways keep picture, words and step in sight', PHONE_SIDEWAYS, false],
  ['wide screens keep picture, words and step in sight', WIDE, false],
] as const)
  test(name, async ({ page }) => {
    await openAs(page, GRADE3_NAME);
    await openDialogOnce(page);
    const found: string[] = [];
    for (const frame of frames) found.push(...(await faults(page, frame, upright)));
    expect(found).toEqual([]);
  });

test('the same holds in English', async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem('math3d.settings', JSON.stringify({ lang: 'en' })),
  );
  await openAs(page, GRADE3_NAME);
  await openDialogOnce(page);
  const found = [
    ...(await faults(page, { width: 375, height: 667 }, true, true)),
    ...(await faults(page, { width: 390, height: 844 }, true, true)),
    ...(await faults(page, { width: 844, height: 390 }, false, true)),
    ...(await faults(page, { width: 1194, height: 834 }, false, true)),
  ];
  expect(found).toEqual([]);
});

test('a notch does not cover the dialog on a phone held sideways', async ({ page }) => {
  await page.setViewportSize({ width: 852, height: 393 });
  await openAs(page, GRADE3_NAME);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setSafeAreaInsetsOverride', {
    insets: { left: 59, right: 59, bottom: 21 },
  });
  await openDialogOnce(page);
  const box = await page.locator('#dialog').boundingBox();
  if (!box) throw new Error('dialog missing');
  expect(box.x).toBeGreaterThanOrEqual(59);
  expect(box.x + box.width).toBeLessThanOrEqual(852 - 59);
});

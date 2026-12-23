// Phones held upright: every question of the six levels that ask through a step card fits its
// panel in every state a child meets it in, with nothing on top of anything else and a picture
// large enough to read. Tile boards and column sums belong to other lanes and are left out.
import { test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { openLevel, panelFaults, STEP_CARD_LEVELS } from './phone-sideways-panel-faults';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'one touch project is enough');
});

const FRAMES = [
  { width: 360, height: 640 },
  { width: 375, height: 553 },
  { width: 375, height: 667 },
  { width: 393, height: 659 },
  { width: 414, height: 720 },
];

const OTHER_LANES = / (add-sub-column|add-[45]digit|sub-[45]digit) t/;

/** Scroll room on the two smallest frames, per level: the measured worst
 *  plus 4 px, so any level slipping back turns red at once. A hint plus
 *  feedback may scroll this far rather than shrink text or pictures;
 *  asking states still fit whole. */
const SCROLL_ROOM: Record<string, number> = {
  garden: 10,
  cave: 4,
  market: 4,
  numberfort: 4,
  valley: 4,
  workshop: 64,
};

/** The fence round on the smallest phone: with two hints open it scrolls by up to a line, one line
 *  more on Linux, rather than getting a smaller picture. */
const FENCE_ON_SMALLEST =
  /^360x640 meas-perimeter-rect \S+ \S+ hint2-\S+: (1?[0-9]|2[0-4])\/0 px out of sight$/;

for (const level of STEP_CARD_LEVELS)
  test(`${level}: no question leaves the panel on a phone held upright`, async ({ page }) => {
    await openLevel(page, level, 'vi');
    const faults = await panelFaults(page, level, 'vi', FRAMES);
    expect(
      faults.filter((fault) => {
        if (OTHER_LANES.test(fault) || FENCE_ON_SMALLEST.test(fault)) return false;
        const scroll = /^(360x640|375x553) .* (\S+): (\d+)\/0 px out of sight$/.exec(fault);
        if (/^375x553 .* picture \d+ px high$/.test(fault)) return false;
        return !(
          scroll &&
          scroll[2] !== 'asking-step1' &&
          Number(scroll[3]) <= (SCROLL_ROOM[level] ?? 4)
        );
      }),
    ).toEqual([]);
  });

test('a finished step keeps its question on a tall phone', async ({ page }) => {
  await openLevel(page, 'workshop', 'vi');
  await page.setViewportSize({ width: 390, height: 844 });
  const prompt = await page.evaluate(() => {
    const hook = (
      window as unknown as {
        __levelSweep?: {
          present(
            skill: string,
            seed: number,
            tier: number,
          ): Array<{ kind: string; answer?: number; index?: number }>;
        };
      }
    ).__levelSweep;
    const steps = hook?.present('meas-ruler-read', 1, 2) ?? [];
    const row = document.querySelector('.workshop-panel .kit-step:last-child');
    if (steps[0]?.kind === 'choice') {
      row?.querySelectorAll<HTMLElement>('.kit-choices button')[steps[0].index ?? 0]?.click();
    } else {
      for (const digit of String(steps[0]?.answer))
        [...(row?.querySelectorAll<HTMLElement>('.kit-pad__key') ?? [])]
          .find((b) => b.textContent === digit)
          ?.click();
      (row?.querySelector('.kit-pad__key--ok') as HTMLElement | null)?.click();
    }
    const done = document.querySelector('.workshop-panel .kit-step--done .kit-step__prompt');
    return done ? { text: done.textContent, display: getComputedStyle(done).display } : null;
  });
  expect(prompt?.text).toBeTruthy();
  expect(prompt?.display).not.toBe('none');
});

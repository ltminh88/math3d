// "Choose all the cubes" in the Valley: four stone blocks, each with three lengths and a letter.
// To one scale a cube of 1 cm beside a box of 9 cm was a few pixels wide and lay under its own
// lengths, which also covered each other; turning the board pushed everything still closer. Every
// length and letter has to be readable, however the blocks are turned.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { openLevel } from './phone-sideways-panel-faults';

test.describe.configure({ timeout: SLOW_TEST_MS });
// Where things stand is asked here, not how they get there: every turn is there at once.
test.use({ contextOptions: { reducedMotion: 'reduce' } });

/** Blocks of very different sizes: [tier, seed]. */
const DRAWINGS = [
  [2, 1],
  [2, 44],
  [3, 22],
] as const;
/** An upright phone and an iPad held sideways are the two layouts of the board. */
const FRAMES: Record<string, readonly { width: number; height: number }[]> = {
  'mobile-pixel': [
    { width: 375, height: 667 },
    { width: 412, height: 839 },
  ],
  'tablet-landscape': [
    { width: 1194, height: 834 },
    { width: 1024, height: 694 },
  ],
};

const placesOf = (page: Page, selector: string) =>
  page.locator(selector).evaluateAll((all) => all.map((el) => (el as HTMLElement).style.transform));

const nextFrames = (page: Page, count: number) =>
  page.evaluate(
    (n) =>
      new Promise<void>((done) => {
        const next = (left: number): void => {
          if (left) requestAnimationFrame(() => next(left - 1));
          else done();
        };
        next(n);
      }),
    count,
  );

/** What is written on the board and covered by something else written there, or by a card. */
const covered = (page: Page) =>
  page.evaluate(() => {
    const RIM = 3; // the empty rim of a chip (px)
    const seen = (selector: string) =>
      [...document.querySelectorAll<HTMLElement>(selector)]
        .filter((el) => el.checkVisibility())
        .map((el) => ({
          name: el.textContent?.trim().slice(0, 24),
          box: el.getBoundingClientRect(),
        }));
    const chips = seen('.valley-chip');
    const cards = seen('.valley-panel, .valley-guide, .valley-progress, .level-leave');
    const reach = (a: DOMRect, b: DOMRect) =>
      Math.min(
        Math.min(a.right, b.right) - Math.max(a.left, b.left),
        Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top),
      );
    return chips.flatMap((chip, i) => [
      ...(chip.box.left < 0 || chip.box.right > innerWidth ? [`${chip.name} off the screen`] : []),
      ...[...chips.slice(i + 1), ...cards]
        .filter((other) => reach(chip.box, other.box) > RIM)
        .map((other) => `${chip.name} on ${other.name}`),
    ]);
  });

for (const [project, frames] of Object.entries(FRAMES))
  for (const frame of frames)
    test(`every length and letter of four stone blocks can be read at ${frame.width}x${frame.height}, turned or not`, async ({
      page,
    }, info) => {
      test.skip(info.project.name !== project, 'each layout of the board has a project of its own');
      await openLevel(page, 'valley', 'vi');
      await page.setViewportSize(frame);
      for (const [tier, seed] of DRAWINGS) {
        await page.evaluate(([t, s]) => window.__levelSweep?.present('geo-solid-identify', s, t), [
          tier,
          seed,
        ] as const);
        await expect(page.locator('.valley-chip--size')).toHaveCount(12);
        // The panel has its new size after one frame and the board its place after two.
        await nextFrames(page, 4);
        const letters = await placesOf(page, '.valley-chip--letter');
        for (let turn = 0; turn <= 2; turn++) {
          if (turn) {
            await page.locator('.valley-turn').nth(1).click();
            await nextFrames(page, 2);
          }
          const where = `tier ${tier}, seed ${seed}, turned ${turn}`;
          expect(await covered(page), where).toEqual([]);
          expect(await page.evaluate(() => window.__valley?.state().turnSteps), where).toBe(turn);
          // The blocks turn where they stand, so each keeps its place on the board and its letter.
          expect(await placesOf(page, '.valley-chip--letter'), where).toEqual(letters);
        }
        await nextFrames(page, 20);
        const late = `tier ${tier}, seed ${seed}: the board jumped`;
        expect(await placesOf(page, '.valley-chip--letter'), late).toEqual(letters);
        // A hint makes the card taller: the board makes room for it in the next frame, not later.
        await page.locator('.valley-hint-button').click();
        await nextFrames(page, 2);
        const withHint = await placesOf(page, '.valley-chip--letter');
        expect(await covered(page), `${late} for a hint`).toEqual([]);
        await nextFrames(page, 20);
        expect(await placesOf(page, '.valley-chip--letter'), `${late} after the hint`).toEqual(
          withHint,
        );
      }
    });

test('on the lowest upright phone the question card covers none of the four blocks', async ({
  page,
}, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'an upright phone');
  await openLevel(page, 'valley', 'vi');
  // An iPhone SE with the bars of Safari around the game.
  await page.setViewportSize({ width: 375, height: 553 });
  for (const [tier, seed] of DRAWINGS) {
    await page.evaluate(([t, s]) => window.__levelSweep?.present('geo-solid-identify', s, t), [
      tier,
      seed,
    ] as const);
    await expect(page.locator('.valley-chip--size')).toHaveCount(12);
    await nextFrames(page, 4);
    const under = await page.evaluate(() => {
      const top = document.querySelector('.valley-panel')?.getBoundingClientRect().top ?? 0;
      return [...document.querySelectorAll('.valley-chip, .valley-target')]
        .filter((el) => el.getBoundingClientRect().bottom > top + 1)
        .map((el) => el.textContent?.trim() || el.getAttribute('data-target'));
    });
    expect(under, `tier ${tier}, seed ${seed}: under the question card`).toEqual([]);
  }
});

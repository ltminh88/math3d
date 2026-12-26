// Small Android tablets (8.7 inch, 1007x601 CSS, less in Chrome): every skill level, every skill x
// tier x seed, every state. The whole question must fit without scrolling, nothing in it or around
// it may lie over something else, buttons are at least 44 px and words at least 13 px, and a picture
// is as large as its room lets it be. Up to 559 px of height such a tablet has the layout of a phone
// held sideways, from 560 px on the one of an iPad.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitForStoreBoot } from './legacy-live-save-fixtures';
import {
  measurePanelInPage,
  type SweepRecord,
  sweepSkillLevelInPage,
} from './level-states-sweep-drive';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS * 4 });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-portrait', 'frames are resized inside the test');
});

const LEVELS = ['garden', 'cave', 'market', 'numberfort', 'valley', 'workshop'];

async function enter(page: Page, level: string): Promise<void> {
  await page.evaluate((r) => window.__game?.teleportToGate(r), level);
  const interact = page.locator('#interact');
  await expect(interact).toBeVisible();
  await interact.click();
  await expect(page.locator(`.${level}-panel`)).toBeVisible();
  await page.waitForTimeout(300);
}

async function openWorld(page: Page): Promise<void> {
  await page.addInitScript(() => {
    localStorage.setItem('math3d.settings', JSON.stringify({ lang: 'vi' }));
  });
  await page.goto('/');
  await waitForStoreBoot(page, { timeout: 120_000 });
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').click();
  await expect(page.locator('body')).toHaveClass(/playing/);
  await page.evaluate(
    (done) => window.__game?.seedProgress({ bridgeComplete: true, completedLevels: done }),
    [...LEVELS, 'field', 'forest', 'city', 'tower'],
  );
}

const faultsOf = (r: SweepRecord, leastPicture: number): string[] =>
  [
    r.scrollY > 1 && `scrolls ${r.scrollY}`,
    r.smallButtons > 0 && 'a button under 44 px',
    r.smallText > 0 && 'words under 13 px',
    r.clipped > 0 && 'something cut off',
    r.covered > 0 && 'a button under something',
    r.overlaps > 0 && 'two things over each other',
    r.flatPictures > 0 && 'a flat picture',
    r.escapedPictureParts > 0 && 'a picture out of its frame',
    r.pic > 0 && r.pic < leastPicture && `a picture ${r.pic} px tall`,
  ].filter((fault): fault is string => Boolean(fault));

/** Asks every question of every level at each frame (width, height, the least a picture may measure:
 *  the flattest one is a row of banknotes) and names each kind of fault once. */
async function faultsAt(
  page: Page,
  frames: readonly (readonly [number, number, number])[],
  seeds: number[],
): Promise<string[]> {
  const found: string[] = [];
  for (const level of LEVELS) {
    await enter(page, level);
    for (const [width, height, leastPicture] of frames) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(120);
      const records = await page.evaluate(sweepSkillLevelInPage, {
        level,
        tiers: [1, 2, 3],
        seeds,
        measureSource: measurePanelInPage.toString(),
      });
      expect(records.length, `${level} ${width}x${height}`).toBeGreaterThan(200);
      const named = new Set<string>();
      for (const record of records)
        for (const fault of faultsOf(record, leastPicture)) {
          const kind = fault.replace(/\d+/g, '');
          if (named.has(kind)) continue;
          named.add(kind);
          found.push(
            `${level} ${width}x${height} ${record.label} ${record.state}: ${fault} [${record.sample}]`,
          );
        }
    }
    await page.locator('.level-leave').click();
    await expect.poll(() => page.evaluate(() => window.__game?.levelRunning())).toBe(false);
  }
  return found;
}

test('small Android tablets: skill levels fit without scrolling', async ({ page }) => {
  await openWorld(page);
  const frames = [
    [1007, 500, 96],
    [1007, 559, 96],
    [1007, 601, 64],
    [601, 1007, 70],
  ] as const;
  expect(await faultsAt(page, frames, [1, 2])).toEqual([]);
});

// Just above the phone layout: at 560 px of height the wide two-column layout takes over, and a
// hint open must still fit (it scrolled by up to 48 px when the phone layout stopped at 559).
test('small Android tablets: hints fit at 1007x560', async ({ page }) => {
  await page.setViewportSize({ width: 1007, height: 560 });
  await openWorld(page);
  expect(await faultsAt(page, [[1007, 560, 64]], [1])).toEqual([]);
});

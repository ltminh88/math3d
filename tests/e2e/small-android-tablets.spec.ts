// Small Android tablets (8.7 inch, 1007x601 CSS, less in Chrome): every
// skill level, every skill x tier x two seeds, every state, must fit
// without scrolling, buttons at least 44 px, text at least 13 px.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitForStoreBoot } from './legacy-live-save-fixtures';
import { measurePanelInPage, sweepSkillLevelInPage } from './level-states-sweep-drive';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS * 4 });

const LEVELS = ['garden', 'cave', 'market', 'numberfort', 'valley', 'workshop'];
const FRAMES: Array<[number, number]> = [
  [1007, 500],
  [1007, 559],
  [1007, 601],
  [601, 1007],
];

async function enter(page: Page, level: string): Promise<void> {
  await page.evaluate((r) => window.__game?.teleportToGate(r), level);
  const interact = page.locator('#interact');
  await expect(interact).toBeVisible();
  await interact.click();
  await expect(page.locator(`.${level}-panel`)).toBeVisible();
  await page.waitForTimeout(300);
}

test('small Android tablets: skill levels fit without scrolling', async ({ page }, info) => {
  test.skip(info.project.name !== 'tablet-portrait', 'frames are resized inside the test');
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
  const failures: string[] = [];
  for (const level of LEVELS) {
    await enter(page, level);
    for (const [width, height] of FRAMES) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(120);
      const records = await page.evaluate(sweepSkillLevelInPage, {
        level,
        tiers: [1, 2, 3],
        seeds: [1, 2],
        measureSource: measurePanelInPage.toString(),
      });
      const worst = records.reduce(
        (a, r) => (r.scrollY > a.scrollY ? r : a),
        records[0] as (typeof records)[number],
      );
      const small = Math.max(...records.map((r) => r.smallButtons));
      const tiny = Math.max(...records.map((r) => r.smallText));
      console.log(
        `${level} ${width}x${height}: ${records.length} states scroll=${worst.scrollY} (${worst.label} ${worst.state}) small=${small} tiny=${tiny}`,
      );
      if (worst.scrollY > 1)
        failures.push(
          `${level} ${width}x${height} scrolls ${worst.scrollY} (${worst.label} ${worst.state})`,
        );
      if (small > 0) failures.push(`${level} ${width}x${height} buttons under 44 px: ${small}`);
      if (tiny > 0) failures.push(`${level} ${width}x${height} text under 13 px: ${tiny}`);
    }
    await page.locator('.level-leave').click();
    await expect.poll(() => page.evaluate(() => window.__game?.levelRunning())).toBe(false);
  }
  expect(failures).toEqual([]);
});

// Just above the phone layout: at 560 px of height the wide two-column
// layout takes over, and a hint open must still fit (it scrolled by up
// to 48 px when the phone layout stopped at 559).
test('small Android tablets: hints fit at 1007x560', async ({ page }, info) => {
  test.skip(info.project.name !== 'tablet-portrait', 'frames are resized inside the test');
  await page.addInitScript(() => {
    localStorage.setItem('math3d.settings', JSON.stringify({ lang: 'vi' }));
  });
  await page.setViewportSize({ width: 1007, height: 560 });
  await page.goto('/');
  await waitForStoreBoot(page, { timeout: 120_000 });
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').click();
  await expect(page.locator('body')).toHaveClass(/playing/);
  await page.evaluate(
    (done) => window.__game?.seedProgress({ bridgeComplete: true, completedLevels: done }),
    [...LEVELS, 'field', 'forest', 'city', 'tower'],
  );
  const failures: string[] = [];
  for (const level of LEVELS) {
    await enter(page, level);
    const records = await page.evaluate(sweepSkillLevelInPage, {
      level,
      tiers: [1, 2, 3],
      seeds: [1],
      measureSource: measurePanelInPage.toString(),
    });
    const worst = records.reduce(
      (a, r) => (r.scrollY > a.scrollY ? r : a),
      records[0] as (typeof records)[number],
    );
    console.log(
      `${level} 1007x560: ${records.length} states scroll=${worst.scrollY} (${worst.label} ${worst.state})`,
    );
    if (worst.scrollY > 1)
      failures.push(`${level} 1007x560 scrolls ${worst.scrollY} (${worst.label} ${worst.state})`);
    await page.locator('.level-leave').click();
    await expect.poll(() => page.evaluate(() => window.__game?.levelRunning())).toBe(false);
  }
  expect(failures).toEqual([]);
});

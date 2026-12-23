// Column sums in a level panel (Pháo Đài Số, Khu Vườn): the panel hugs its
// content instead of covering the frame, the leave button stays reachable,
// a question with no picture keeps its story and done steps when a hint or
// feedback shows, and phone landscape keeps the shared landscape layout.
import { type Page, test } from '@playwright/test';
import { expect, waitForStoreBoot } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: 120_000 });

const ALL_LEVELS = [
  'field',
  'forest',
  'city',
  'tower',
  'garden',
  'valley',
  'workshop',
  'cave',
  'market',
  'numberfort',
];

async function boot(page: Page): Promise<void> {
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
    ALL_LEVELS,
  );
}

async function enter(page: Page, level: string): Promise<void> {
  await page.evaluate((r) => window.__game?.teleportToGate(r), level);
  const interact = page.locator('#interact');
  await expect(interact).toBeVisible();
  await interact.click();
  await expect(page.locator(`.${level}-panel`)).toBeVisible();
  await page.waitForTimeout(300);
}

async function leave(page: Page): Promise<void> {
  await page.locator('.level-leave').click();
  await expect.poll(() => page.evaluate(() => window.__game?.levelRunning())).toBe(false);
}

async function present(page: Page, skill: string, tier: number): Promise<void> {
  await page.evaluate(
    ([s, t]) => {
      const hook = (
        window as unknown as {
          __levelSweep?: { present(skill: string, seed: number, tier: number): unknown };
        }
      ).__levelSweep;
      hook?.present(s as string, 1, t as number);
    },
    [skill, tier],
  );
  await page.waitForTimeout(200);
}

test('column-sum panel hugs its content and keeps the leave button clear', async ({ page }) => {
  await boot(page);
  await page.setViewportSize({ width: 393, height: 852 });
  await enter(page, 'garden');
  await present(page, 'add-sub-column', 1);
  const garden = await page.evaluate(() => {
    const panel = document.querySelector('.garden-panel') as HTMLElement;
    const leaveBtn = document.querySelector('.level-leave') as HTMLElement;
    const r = leaveBtn.getBoundingClientRect();
    const at = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return {
      panelHeight: panel.getBoundingClientRect().height,
      leaveClear: !!at && (at === leaveBtn || leaveBtn.contains(at)),
      scroll: panel.scrollHeight - panel.clientHeight,
    };
  });
  expect(garden.panelHeight).toBeLessThan(700);
  expect(garden.leaveClear).toBe(true);
  expect(garden.scroll).toBeLessThanOrEqual(1);
  await leave(page);

  await page.setViewportSize({ width: 744, height: 1133 });
  await enter(page, 'numberfort');
  await present(page, 'add-5digit', 1);
  const fort = await page.evaluate(() => {
    const panel = document.querySelector('.numberfort-panel') as HTMLElement;
    const leaveBtn = document.querySelector('.level-leave') as HTMLElement;
    const r = leaveBtn.getBoundingClientRect();
    const at = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return {
      panelHeight: panel.getBoundingClientRect().height,
      leaveClear: !!at && (at === leaveBtn || leaveBtn.contains(at)),
      scroll: panel.scrollHeight - panel.clientHeight,
    };
  });
  expect(fort.panelHeight).toBeLessThan(900);
  expect(fort.leaveClear).toBe(true);
  expect(fort.scroll).toBeLessThanOrEqual(1);
  await leave(page);
});

test('a column question with no picture keeps its story under a hint', async ({ page }) => {
  await boot(page);
  await page.setViewportSize({ width: 393, height: 852 });
  await enter(page, 'numberfort');
  await present(page, 'sub-5digit', 2);
  await page.locator('.numberfort-hint-button').click();
  await page.waitForTimeout(200);
  const story = page.locator('.numberfort-panel .kit-step-card__story');
  await expect(story).toBeVisible();
  await leave(page);
});

test('phone landscape keeps the shared landscape panel layout', async ({ page }) => {
  await boot(page);
  await page.setViewportSize({ width: 740, height: 360 });
  await enter(page, 'numberfort');
  await present(page, 'add-5digit', 1);
  // The shared landscape sheets stand the picture beside the questions; the column-sum sheet
  // stacks them, so it must stay out of the way here.
  const layout = await page.evaluate(() => {
    const at = (part: string) =>
      (document.querySelector(`.numberfort-panel ${part}`) as Element).getBoundingClientRect();
    return {
      display: getComputedStyle(document.querySelector('.numberfort-panel') as Element).display,
      pictureEnds: at('.numberfort-scene > svg').right,
      questionStarts: at('.kit-step__prompt').left,
    };
  });
  expect(layout.display).toBe('grid');
  expect(layout.pictureEnds).toBeLessThan(layout.questionStarts);
  await leave(page);
});

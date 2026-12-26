// The rest of the small Android tablet (1007 px wide): the forest keys must
// not jump when a hint opens, the tower fits at the boundary heights, and
// the progress / map / profile dialogs stay inside a 1007x500 frame.
import { type Page, test } from '@playwright/test';
import {
  expect,
  SLOW_TEST_MS,
  waitDialogSettled,
  waitForStoreBoot,
} from './legacy-live-save-fixtures';
import { measurePanelInPage } from './level-states-sweep-drive';
import { walkPlainLevel } from './level-states-sweep-plain';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS * 4 });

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
    [
      'garden',
      'cave',
      'market',
      'numberfort',
      'valley',
      'workshop',
      'field',
      'forest',
      'city',
      'tower',
    ],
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

test('forest at 1007x500: opening hints does not move the keys', async ({ page }, info) => {
  test.skip(info.project.name !== 'tablet-portrait', 'frame is resized inside the test');
  await page.setViewportSize({ width: 1007, height: 500 });
  await boot(page);
  await enter(page, 'forest');
  const keyTop = () =>
    page.evaluate(() => {
      const key = document.querySelector('.forest-panel .kit-pad button');
      const panel = document.querySelector('.forest-panel') as HTMLElement;
      return {
        top: key ? Math.round(key.getBoundingClientRect().top) : -1,
        scroll: panel.scrollHeight - panel.clientHeight,
      };
    });
  const before = await keyTop();
  console.log(`forest 1007x500 asking keyTop=${before.top} scroll=${before.scroll}`);
  for (let rung = 1; rung <= 3; rung++) {
    await page.locator('.forest-hint-button').click();
    await page.waitForTimeout(150);
    const now = await keyTop();
    console.log(
      `forest hint${rung} keyTop=${now.top} shift=${now.top - before.top} scroll=${now.scroll}`,
    );
    expect(Math.abs(now.top - before.top), `hint ${rung} moves the keys`).toBeLessThanOrEqual(15);
    expect(now.scroll, `hint ${rung} scrolls`).toBeLessThanOrEqual(1);
  }
  await leave(page);
});

test('tower touch at the boundary heights fits without scrolling', async ({ page }, info) => {
  test.skip(info.project.name !== 'tablet-portrait', 'frames are resized inside the test');
  await boot(page);
  const frames: Array<[number, number]> = [
    [1007, 559],
    [1007, 560],
    [1007, 601],
    [1024, 600],
    [1001, 559],
    [1100, 559],
  ];
  const records = await walkPlainLevel(
    page,
    'tower',
    frames,
    enter,
    leave,
    measurePanelInPage.toString(),
  );
  const failures: string[] = [];
  for (const [w, h] of frames) {
    const mine = records.filter((r) => r.frame === `${w}x${h}`);
    const worst = mine.reduce(
      (a, r) => (r.scrollY > a.scrollY ? r : a),
      mine[0] as (typeof mine)[number],
    );
    console.log(
      `tower ${w}x${h}: ${mine.length} states scroll=${worst.scrollY} (${worst.label} ${worst.state})`,
    );
    if (worst.scrollY > 1)
      failures.push(`tower ${w}x${h} scrolls ${worst.scrollY} (${worst.label} ${worst.state})`);
  }
  expect(failures).toEqual([]);
});

test('progress, map and profile dialogs inside 1007x500', async ({ page }, info) => {
  test.skip(info.project.name !== 'tablet-portrait', 'frame is resized inside the test');
  await page.setViewportSize({ width: 1007, height: 500 });
  await boot(page);
  const measure = (selector: string) =>
    page.evaluate((sel) => {
      const root = document.querySelector(sel) as HTMLElement;
      const box = root.getBoundingClientRect();
      const scrollable = [root, ...root.querySelectorAll('*')].filter(
        (el) => (el as HTMLElement).scrollHeight - (el as HTMLElement).clientHeight > 1,
      ) as HTMLElement[];
      const small = [...root.querySelectorAll('button')].filter((b) => {
        const r = b.getBoundingClientRect();
        return r.width > 0 && (r.width < 44 || r.height < 44);
      }).length;
      return {
        top: Math.round(box.top),
        bottom: Math.round(box.bottom),
        left: Math.round(box.left),
        right: Math.round(box.right),
        scroll: Math.max(0, ...scrollable.map((el) => el.scrollHeight - el.clientHeight)),
        small,
      };
    }, selector);
  const check = async (name: string, selector: string) => {
    const m = await measure(selector);
    console.log(`${name} 1007x500: ${JSON.stringify(m)}`);
    expect(m.top, `${name} top`).toBeGreaterThanOrEqual(0);
    expect(m.bottom, `${name} bottom`).toBeLessThanOrEqual(500);
    expect(m.left, `${name} left`).toBeGreaterThanOrEqual(0);
    expect(m.right, `${name} right`).toBeLessThanOrEqual(1007);
    expect(m.small, `${name} buttons under 44`).toBe(0);
  };

  await page.evaluate(() =>
    (document.querySelector('#sticker-book-button') as HTMLElement).click(),
  );
  await expect(page.locator('#dialog')).toHaveAttribute('open', '');
  await waitDialogSettled(page);
  await page.locator('[data-progress]').click();
  await expect(page.locator('.progress-view')).toBeVisible();
  await check('progress', '#dialog');
  await page.locator('#dialog .dialog-close').click();

  await page.evaluate(() => (document.querySelector('#open-map') as HTMLElement).click());
  await expect(page.locator('#world-map')).toBeVisible();
  await page.waitForTimeout(300);
  await check('map panel', '#world-map .map-panel');
  await page.locator('#close-map').click();

  await page.evaluate(() => (document.querySelector('#settings') as HTMLElement).click());
  await waitDialogSettled(page);
  await page.locator('#switch-player').click();
  await expect(page.locator('.profile-picker-panel')).toBeVisible();
  await check('profile', '.profile-picker-panel');
});

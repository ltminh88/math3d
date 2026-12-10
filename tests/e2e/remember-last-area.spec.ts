// The game opens where the child last stood: after a reload the player is at the front of
// the remembered area's gate (a safe spot, not the raw coordinate), a child who has not
// crossed the bridge still opens at the village, and coming back from the menu on the same
// page keeps the exact spot.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitForStoreBoot } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(
    info.project.name !== 'desktop-chromium' && info.project.name !== 'tablet-portrait',
    'the remembered area does not depend on the viewport: one mouse and one touch project',
  );
});

type Press = (selector: string) => Promise<void>;

function presser(page: Page, touch: boolean): Press {
  return (selector) => (touch ? page.locator(selector).tap() : page.locator(selector).click());
}

async function boot(page: Page): Promise<void> {
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window);
}

async function startPlaying(page: Page, press: Press): Promise<void> {
  await press('#play');
  await expect(page.locator('body')).toHaveClass(/playing/);
}

async function playerPosition(page: Page): Promise<{ x: number; z: number }> {
  const pos = await page.evaluate(() => {
    const p = window.__parity?.player.position;
    return p ? { x: p.x, z: p.z } : undefined;
  });
  if (!pos) throw new Error('no player position');
  return pos;
}

const distance = (a: { x: number; z: number }, x: number, z: number) =>
  Math.hypot(a.x - x, a.z - z);

test('a reload opens the game at the gate of the area the child last stood in', async ({
  page,
}, info) => {
  const press = presser(page, info.project.use.hasTouch === true);
  await page.goto('/');
  await boot(page);
  await startPlaying(page, press);
  await page.evaluate(() =>
    window.__game?.seedProgress({
      bridgeComplete: true,
      questComplete: true,
      completedLevels: ['field', 'forest'],
    }),
  );
  // Deep inside the city, away from its gate at (58.5, 7.6).
  await page.evaluate(() => window.__game?.teleport(52, 16));
  await expect(page.locator('#area-name')).toHaveText('Thành Phố Con Số');

  await page.reload();
  await boot(page);
  await startPlaying(page, press);
  await expect(page.locator('#area-name')).toHaveText('Thành Phố Con Số');
  // The front of the city gate, not the spot the child reloaded on.
  expect(distance(await playerPosition(page), 58.5, 9.5)).toBeLessThan(0.5);
});

test('a child who has not crossed the bridge still opens at the village', async ({
  page,
}, info) => {
  const press = presser(page, info.project.use.hasTouch === true);
  await page.goto('/');
  await boot(page);
  await startPlaying(page, press);
  // The English island is on the village bank: the area is remembered, the bridge is not crossed.
  await page.evaluate(() => window.__game?.teleportToGate('island'));
  await expect(page.locator('#area-name')).toHaveText('Đảo Tiếng Anh');

  await page.reload();
  await boot(page);
  await startPlaying(page, press);
  await expect(page.locator('#area-name')).toHaveText('Làng Khởi Đầu');
  expect(distance(await playerPosition(page), -6, 6)).toBeLessThan(0.5);
});

test('coming back from the menu on the same page keeps the exact spot', async ({ page }, info) => {
  const press = presser(page, info.project.use.hasTouch === true);
  await page.goto('/');
  await boot(page);
  await startPlaying(page, press);
  await page.evaluate(() =>
    window.__game?.seedProgress({ bridgeComplete: true, questComplete: true }),
  );
  // In the garden, away from its gate front at (21.8, -4.1).
  await page.evaluate(() => window.__game?.teleport(15, 2));
  await expect(page.locator('#area-name')).toHaveText('Khu Vườn Bên Sông');

  await press('#settings');
  await press('#return-menu');
  await expect(page.locator('#welcome')).toBeVisible();
  await startPlaying(page, press);
  expect(distance(await playerPosition(page), 15, 2)).toBeLessThan(0.5);
});

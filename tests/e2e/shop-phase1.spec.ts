// Shop Phase 1: the 13 new outfits buy, wear and show in the scene (VLM's star
// crown swaps to the crystal crown — one head spot); the 7 new decor items place
// on their own spots, and all 7 cost at most 14 extra draw calls (2 per merged
// mesh, as the shop HUD test budgets). Coins are seeded through a legacy v1 save,
// like the shop-purchase spec.
import { type Page, test } from '@playwright/test';
import { formatNumber } from '../../src/numbers/numbers-format';
import {
  expect,
  SLOW_TEST_MS,
  waitDialogSettled,
  waitForStoreBoot,
} from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });

const NEW_OUTFITS = [
  'vlm-golden-cape',
  'vlm-crystal-crown',
  'vlm-sun-medal',
  'vlm-magic-scroll',
  'vlm-phoenix-cape',
  'vlm-star-crown',
  'vlm-dragon-staff',
  'avatar-fox-ears',
  'avatar-star-scarf',
  'avatar-magic-cape',
  'avatar-unicorn-horn',
  'avatar-dragon-wings',
  'avatar-golden-armor',
];
const NEW_DECOR = [
  'decor-sunflower-bed',
  'decor-snowman',
  'decor-mushroom-house',
  'decor-crystal-tree',
  'decor-dragon-statue',
  'decor-rainbow-fountain',
  'decor-star-observatory',
];

const legacySave = (coins: number) =>
  JSON.stringify({
    version: 1,
    xp: 30,
    coins,
    bridge: 0,
    questAccepted: false,
    questComplete: false,
    avatar: 'boy',
    table: 0,
    sound: false,
    music: false,
    combo: 0,
    questionStats: {},
    review: [],
    started: true,
  });

async function startWithCoins(page: Page, coins: number): Promise<void> {
  await page.addInitScript((save) => {
    const key = 'aigame3d_multiplication_save';
    if (localStorage.getItem(key) === null) localStorage.setItem(key, save);
  }, legacySave(coins));
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window);
  await expect(page.locator('#coins')).toHaveText(formatNumber(coins));
  await page.locator('#play').click();
  await expect(page.locator('body')).toHaveClass(/playing/);
}

/** Names of the cosmetic meshes in the scene, by the object they hang from. */
const wornInScene = () => {
  const world = window.__parity as unknown as {
    scene: import('three').Scene;
    milo: import('three').Object3D;
    player: import('three').Object3D;
  };
  const names = (o: import('three').Object3D) =>
    o.children.filter((c) => c.name.startsWith('cosmetic:')).map((c) => c.name);
  return { milo: names(world.milo), player: names(world.player), scene: names(world.scene) };
};

/** World positions of the placed decor meshes. */
const decorPositions = () =>
  (window.__parity as unknown as { scene: import('three').Scene }).scene.children
    .filter((c) => c.name.startsWith('cosmetic:decor-'))
    .map((c) => [c.name, c.position.x, c.position.z]);

const card = (page: Page, id: string) => page.locator(`[data-card="${id}"]`);

async function buy(page: Page, id: string): Promise<void> {
  await card(page, id).locator('[data-action="ask"]').click();
  await card(page, id).locator('[data-action="buy"]').click();
  await expect(card(page, id)).toHaveAttribute('data-state', 'owned');
}

async function setWorn(page: Page, id: string, worn: boolean): Promise<void> {
  await card(page, id)
    .locator(`[data-action="${worn ? 'equip' : 'unequip'}"]`)
    .click();
  await expect(card(page, id)).toHaveAttribute('data-state', worn ? 'equipped' : 'owned');
}

/** Median of a few `renderer.info.render.calls` samples (dialog closed, camera settled). */
async function drawCalls(page: Page): Promise<number> {
  await page.evaluate(() => {
    window.__game?.teleport(-6, 0.5);
    const world = window.__parity as unknown as {
      target: { set(x: number, y: number, z: number): void };
    };
    world.target.set(-6, 0, 0.5);
  });
  await page.waitForTimeout(2500);
  const samples: number[] = [];
  for (let i = 0; i < 5; i++) {
    samples.push(await page.evaluate(() => window.__parity?.renderer.info.render.calls ?? 0));
    await page.waitForTimeout(200);
  }
  return samples.sort((a, b) => a - b)[2] as number;
}

/** Frame VLM and the player for a screenshot (camera-rig recipe: set view fields directly). */
async function frameCharacters(page: Page): Promise<void> {
  await page.evaluate(() => {
    window.__game?.teleport(-1.3, 1.5);
    const world = window.__parity as unknown as {
      distance: number;
      viewDistance: number;
      pitch: number;
      viewPitch: number;
      yaw: number;
      target: { set(x: number, y: number, z: number): void };
    };
    world.distance = 16;
    world.viewDistance = 16;
    world.pitch = 0.6;
    world.viewPitch = 0.6;
    world.yaw = Math.PI + 0.57;
    world.target.set(-1.3, 0, 1.5);
  });
  await page.waitForTimeout(1500);
}

/** Frame the decor pocket (now x -9..2.5, z -9.8..-1.8) for a screenshot. */
async function frameDecor(page: Page): Promise<void> {
  await page.evaluate(() => {
    window.__game?.teleport(-3.2, -5.5);
    const world = window.__parity as unknown as {
      distance: number;
      viewDistance: number;
      pitch: number;
      viewPitch: number;
      yaw: number;
      target: { set(x: number, y: number, z: number): void };
    };
    world.distance = 22;
    world.viewDistance = 22;
    world.pitch = 0.7;
    world.viewPitch = 0.7;
    world.yaw = Math.PI + 0.57;
    world.target.set(-3.2, 0, -5.5);
  });
  await page.waitForTimeout(1500);
}

test('the 13 new outfits buy, wear and show in the scene; the crown swaps', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  // 13 outfits cost 6 150 coins in total.
  await startWithCoins(page, 7000);
  await page.locator('#open-shop').click();

  for (const id of NEW_OUTFITS.slice(0, 7)) await buy(page, id);
  await page.locator('#shop-tab-avatar-outfit').click();
  for (const id of NEW_OUTFITS.slice(7)) await buy(page, id);

  await page.locator('#shop-tab-vlm-outfit').click();
  await setWorn(page, 'vlm-crystal-crown', true);
  await setWorn(page, 'vlm-sun-medal', true);
  await setWorn(page, 'vlm-phoenix-cape', true);
  await page.locator('#shop-tab-avatar-outfit').click();
  await setWorn(page, 'avatar-fox-ears', true);
  await setWorn(page, 'avatar-star-scarf', true);
  await setWorn(page, 'avatar-dragon-wings', true);
  expect((await page.evaluate(wornInScene)).milo).toEqual([
    'cosmetic:vlm-crystal-crown',
    'cosmetic:vlm-sun-medal',
    'cosmetic:vlm-phoenix-cape',
  ]);
  expect((await page.evaluate(wornInScene)).player).toEqual([
    'cosmetic:avatar-fox-ears',
    'cosmetic:avatar-star-scarf',
    'cosmetic:avatar-dragon-wings',
  ]);
  const snap = await page.evaluate(() => window.__game?.snapshot());
  expect(snap?.profile.settings.equipped).toEqual({
    vlm: { head: 'vlm-crystal-crown', neck: 'vlm-sun-medal', back: 'vlm-phoenix-cape' },
    avatar: { head: 'avatar-fox-ears', neck: 'avatar-star-scarf', back: 'avatar-dragon-wings' },
    decor: [],
  });

  // One head spot: the star crown replaces the crystal crown.
  await page.locator('#shop-tab-vlm-outfit').click();
  await setWorn(page, 'vlm-star-crown', true);
  await expect(card(page, 'vlm-crystal-crown')).toHaveAttribute('data-state', 'owned');
  // The applier detaches the old crown and appends the new one, so the new crown
  // comes last in milo's children (the set of worn items is what matters here).
  expect((await page.evaluate(wornInScene)).milo).toEqual([
    'cosmetic:vlm-sun-medal',
    'cosmetic:vlm-phoenix-cape',
    'cosmetic:vlm-star-crown',
  ]);

  await waitDialogSettled(page);
  await page.locator('#close-dialog').click();
  await frameCharacters(page);
  await page.screenshot({ path: 'test-results/shop-phase1-outfits.png' });

  await page.reload();
  await waitForStoreBoot(page);
  await expect
    .poll(() => page.evaluate(wornInScene))
    .toEqual({
      milo: ['cosmetic:vlm-star-crown', 'cosmetic:vlm-sun-medal', 'cosmetic:vlm-phoenix-cape'],
      player: [
        'cosmetic:avatar-fox-ears',
        'cosmetic:avatar-star-scarf',
        'cosmetic:avatar-dragon-wings',
      ],
      scene: [],
    });
  expect(errors).toEqual([]);
});

test('the 7 new decor items place on their own spots; all 7 cost ≤ 14 draw calls', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  // 7 decor items cost 4 100 coins in total.
  await startWithCoins(page, 5000);
  await page.locator('#open-shop').click();
  await page.locator('#shop-tab-village-decor').click();
  for (const id of NEW_DECOR) await buy(page, id);
  await waitDialogSettled(page);
  await page.locator('#close-dialog').click();
  const baseline = await drawCalls(page);

  await page.locator('#open-shop').click();
  await page.locator('#shop-tab-village-decor').click();
  for (const id of NEW_DECOR) await setWorn(page, id, true);
  const positions = await page.evaluate(decorPositions);
  expect(positions).toHaveLength(7);
  expect(new Set(positions.map(([, x, z]) => `${x},${z}`)).size).toBe(7);
  expect((await page.evaluate(wornInScene)).scene).toEqual(NEW_DECOR.map((id) => `cosmetic:${id}`));

  await waitDialogSettled(page);
  await page.locator('#close-dialog').click();
  expect(await drawCalls(page)).toBeLessThanOrEqual(baseline + 14);
  await frameDecor(page);
  await page.screenshot({ path: 'test-results/shop-phase1-decor.png' });

  await page.reload();
  await waitForStoreBoot(page);
  await expect
    .poll(() => page.evaluate(wornInScene))
    .toEqual({
      milo: [],
      player: [],
      scene: NEW_DECOR.map((id) => `cosmetic:${id}`),
    });
  expect(errors).toEqual([]);
});

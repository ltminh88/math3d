// Chapter 3 (phase 18): the tiny market fair and the number castle show on the HUD area badge
// and the world map, and the baked regions add no new draw calls (they bake into the same
// expansion meshes as chapter 2). Their gates stay locked until the cave is done; then both
// gates are open (their levels shipped) and entering starts the level. Uses the test-build
// hooks `window.__game` and `window.__parity`.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitForStoreBoot } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });

const CHAPTER3 = ['market', 'numberfort'] as const;
const NAMES = {
  market: 'Cổng Chợ Phiên Tí Hon',
  numberfort: 'Cổng Lâu Đài Số',
} as const;
const AREAS = {
  market: 'Chợ Phiên Tí Hon',
  numberfort: 'Lâu Đài Số',
} as const;

async function startPlaying(page: Page): Promise<void> {
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').click();
  await expect(page.locator('body')).toHaveClass(/playing/);
}

const statuses = (page: Page) =>
  page.evaluate((ids) => ids.map((id) => window.__game?.gateStatus(id)), [...CHAPTER3]);

/** Walks up to the gate and uses it: tap on touch screens, the E key with a keyboard. */
async function useGate(page: Page, levelId: keyof typeof AREAS, touch: boolean): Promise<void> {
  await page.evaluate((id) => window.__game?.teleportToGate(id), levelId);
  const button = page.locator('#interact');
  await expect(button).toContainText(NAMES[levelId]);
  // Arriving in a region shows its welcome toast; let it land before the gate's toast.
  await expect(page.locator('#area-name')).toHaveText(AREAS[levelId]);
  if (touch) await button.tap();
  else await page.keyboard.press('e');
}

test('chapter 3 gates stay locked until the cave is done, then both open', async ({
  page,
}, testInfo) => {
  const touch = !!testInfo.project.use.hasTouch;
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await startPlaying(page);
  await page.evaluate(() =>
    window.__game?.seedProgress({
      bridgeComplete: true,
      completedLevels: ['field', 'forest', 'city', 'tower', 'garden', 'valley', 'workshop'],
    }),
  );
  expect(await statuses(page)).toEqual(['locked', 'locked']);
  for (const id of CHAPTER3) {
    await useGate(page, id, touch);
    await expect(page.locator('#interact')).toContainText(
      `${NAMES[id]} 🔒 · Hoàn thành Hang Đố Vui để mở`,
    );
    await expect(page.locator('#toast')).toHaveText('Hoàn thành Hang Đố Vui để mở cổng này nhé!');
  }

  await page.evaluate(() => window.__game?.seedProgress({ completedLevels: ['cave'] }));
  expect(await statuses(page)).toEqual(['open', 'open']);
  // Both levels have shipped: each gate is open and using it starts the level.
  // (The gate text is checked before using it — once the level starts, #interact no longer
  // shows the gate text.)
  await expect(page.locator('#gate-numberfort-label small')).not.toHaveText('Sắp ra mắt');
  await page.evaluate(() => window.__game?.teleportToGate('numberfort'));
  await expect(page.locator('#interact')).toContainText('Vào Cổng Lâu Đài Số');
  await expect(page.locator('#area-name')).toHaveText(AREAS.numberfort);
  if (touch) await page.locator('#interact').tap();
  else await page.keyboard.press('e');
  await expect(page.locator('.numberfort-panel')).toBeVisible();
  expect(await page.evaluate(() => window.__game?.levelRunning())).toBe(true);
  if (touch) await page.locator('.level-leave').tap();
  else await page.locator('.level-leave').click();
  await expect.poll(() => page.evaluate(() => window.__game?.levelRunning())).toBe(false);
  await expect(page.locator('#gate-market-label small')).not.toHaveText('Sắp ra mắt');
  await page.evaluate(() => window.__game?.teleportToGate('market'));
  await expect(page.locator('#interact')).toContainText('Vào Cổng Chợ Phiên Tí Hon');
  await expect(page.locator('#area-name')).toHaveText(AREAS.market);
  if (touch) await page.locator('#interact').tap();
  else await page.keyboard.press('e');
  await expect(page.locator('.market-panel')).toBeVisible();
  expect(errors).toEqual([]);
});

/** Median of a few `renderer.info.render.calls` samples, camera settled on (x, z). */
async function drawCallsAt(
  page: Page,
  x: number,
  z: number,
): Promise<{ calls: number; geometries: number; textures: number }> {
  await page.evaluate(
    (p) => {
      window.__game?.teleport(p.x, p.z);
      // Camera-rig recipe: set the view fields directly (no easing drift between samples).
      const world = window.__parity as unknown as {
        distance: number;
        viewDistance: number;
        pitch: number;
        viewPitch: number;
        yaw: number;
        target: { set(x: number, y: number, z: number): void };
      };
      world.distance = 42;
      world.viewDistance = 42;
      // Near-top-down pitch: the ground fills the view, so the drifting clouds stay out of the
      // frustum — with the play pitch (0.72) the count swung ±14 run to run at the numberfort
      // spot. What is left moving is the windmill/beacon (±6 at the spawn spot).
      world.pitch = 1.35;
      world.viewPitch = 1.35;
      world.yaw = 0;
      world.target.set(p.x, 0, p.z);
    },
    { x, z },
  );
  await page.waitForTimeout(2500);
  const samples: number[] = [];
  for (let i = 0; i < 5; i++) {
    samples.push(await page.evaluate(() => window.__parity?.renderer.info.render.calls ?? 0));
    await page.waitForTimeout(200);
  }
  const memory = await page.evaluate(() => {
    const info = window.__parity?.renderer.info.memory;
    return { geometries: info?.geometries ?? 0, textures: info?.textures ?? 0 };
  });
  return { calls: samples.sort((a, b) => a - b)[2] as number, ...memory };
}

test('the area badge and the world map know the chapter 3 regions', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await startPlaying(page);
  await page.evaluate(() => window.__game?.seedProgress({ bridgeComplete: true }));
  for (const [x, z, name] of [
    [-32, -30, 'Chợ Phiên Tí Hon'],
    [61, -2, 'Lâu Đài Số'],
  ] as const) {
    await page.evaluate((p) => window.__game?.teleport(p.x, p.z), { x, z });
    await expect(page.locator('#area-name')).toHaveText(name);
  }

  await page.locator('#open-map').click();
  await expect(page.locator('#world-map')).toBeVisible();
  await expect(page.locator('[data-region]')).toHaveCount(13);
  await page.locator('[data-region="market"]').click();
  await expect(page.locator('#map-detail strong')).toHaveText('🏮 Chợ Phiên Tí Hon');
  await page.locator('[data-region="numberfort"]').click();
  await expect(page.locator('#map-detail strong')).toHaveText('🏰 Lâu Đài Số');
  expect(errors).toEqual([]);
});

test('the new regions add no draw calls', async ({ page }) => {
  await startPlaying(page);
  await page.evaluate(() => window.__game?.seedProgress({ bridgeComplete: true }));
  // Main baselines at these spots (desktop-chromium, top-down fixed camera, 2026-11-23):
  // calls 318 / 161 / 262, geometries 292, textures 25. The branch measured calls
  // 312–314 / 168–169 / 270, geometries 304, textures 27 — the same numbers on a repeat run.
  // Decomposition: the region scenery bakes into the existing expansion meshes (+0 draws);
  // each of the 2 new gates costs 6 draws when visible (the phase-03 gate design: frame,
  // sign, portal, padlock + their shadows), and the sign textures add 2 textures. The bounds
  // below are main + 16 (draws/geometries) and main + 2 (textures): tight enough to catch a
  // future gate-sized addition, loose enough for the windmill/beacon drift at the spawn spot.
  // Phase 1A adds the island gate the same way (+1 sign texture, so the texture bound is 28).
  // Phase 3 adds the Look gate the same way: +3 geometries (its frame/sign/portal meshes)
  // and +1 sign texture, so the bounds are 311 and 29. Measured on this branch
  // (desktop-chromium, twice: the failing run and a probe run): calls 319 / 175 / 271,
  // geometries 311, textures 29 at all three spots — the market calls rose 169 → 175,
  // the documented +6 for a newly visible gate; the draw-call bounds still hold.
  // R219 (2026-12-01): geometries now measure 312 — on main b935c09 (twice, local
  // desktop) and on this branch (CI run 46594281892 + twice local), identical. R219
  // adds no 3D geometry (its diff is English content data + tests + docs), so the +1
  // predates this PR: the same code measured ≤311 in CI run 46579522693, so the count
  // varies by run (lazy geometry upload during boot), and 312 is the value seen 5 times
  // in a row. The bound moves to 312; a future gate-sized addition (+3) still trips
  // it (315 > 312).
  // LOOK workbook stages 1–3 open (2026-12-05) and the look-wb gate at (-10.5, -35) is
  // built, the same 6-draw gate design, in view of the market spot only. Measured locally
  // on desktop-chromium, 3 runs each: main calls 324–325 / 176–177 / 269–270, geometries
  // 310, textures 29; this branch 325–326 / 183 / 269–270, geometries 314–315, textures
  // 30 (CI run 47466350245: market 182). Hiding only that gate's group brings the market
  // back to 177, so the +6 is the gate. Batching it would mean instancing every gate (each
  // has its own sign texture and lock state), so the bounds take the gate's cost instead:
  // market 177 + 6, geometries 312 + 3 (frame/sign/portal), textures 29 + 1 (its sign).
  // CI run 47474693874 then measured geometries 316: the same ±1 boot-upload variance noted
  // above, so the geometry bound is 316.
  // The LOOK Extra book gate is built the same way, in view of the market spot only.
  // Measured locally on desktop-chromium, 3 runs each: main (5cd733b5) calls 320 / 181 /
  // 270–273, geometries 316, textures 30; this branch (ee01658b) calls 321–322 / 187 /
  // 270–273, geometries 320, textures 31. CI measured market 189 twice. Hiding only the
  // new book gate's group brings the market back to 182, so the +6 is the gate. The bounds
  // are the highest measurement + 2 for CI drift (market 191, geometries 322), textures 31;
  // one more gate (+6 draws, +4 geometries, +1 texture) still trips them.
  const spawn = await drawCallsAt(page, -6, 0.5);
  expect(spawn.calls).toBeLessThanOrEqual(334);
  const market = await drawCallsAt(page, -32, -30);
  expect(market.calls).toBeLessThanOrEqual(191);
  const numberfort = await drawCallsAt(page, 61, -2);
  expect(numberfort.calls).toBeLessThanOrEqual(278);
  for (const spot of [spawn, market, numberfort]) {
    expect(spot.geometries).toBeLessThanOrEqual(322);
    expect(spot.textures).toBeLessThanOrEqual(31);
  }
});

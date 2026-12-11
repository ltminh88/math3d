// The girl model in the game: picking the grade-1 profile shows the girl model,
// picking the grade-3 profile shows the boy model, and switching mid-walk keeps
// the walk target and leaks no GPU geometry.
import { type Page, type TestInfo, test } from '@playwright/test';
import {
  expect,
  pickProfile,
  SLOW_TEST_MS,
  waitDialogSettled,
  waitForStoreBoot,
} from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });

// Stand-in names (src/store/roster-identities.ts): no real name in a test file or its traces.
const OLDER = 'Anh Thử';
const YOUNGER = 'Em Thử';

const GIRL_SHIRT = 0x9774b8;
const BOY_SHIRT = 0xebae42;

test.beforeEach(async ({ page }) => {
  await page.addInitScript(
    (names) => {
      (globalThis as { __ROSTER_NICKNAMES__?: unknown }).__ROSTER_NICKNAMES__ = names;
    },
    { grade3: OLDER, grade1: YOUNGER },
  );
});

/** Material colours of the player model in the live scene. */
const modelColors = (): number[] => {
  const world = window.__parity as unknown as {
    player: import('three').Object3D;
  };
  const meshes: import('three').Mesh[] = [];
  world.player.traverse((node) => {
    if ((node as import('three').Mesh).isMesh) meshes.push(node as import('three').Mesh);
  });
  return [
    ...new Set(
      meshes.map((m) => (m.material as import('three').MeshStandardMaterial).color.getHex()),
    ),
  ];
};

/** Poll the live scene until the wanted model is the one standing there. */
async function expectModel(page: Page, shirt: number, otherShirt: number): Promise<void> {
  await expect
    .poll(
      async () => {
        const colors = await page.evaluate(modelColors);
        return colors.includes(shirt) && !colors.includes(otherShirt);
      },
      { timeout: 30000 },
    )
    .toBe(true);
}

const geometryCount = (page: Page): Promise<number> =>
  page.evaluate(() => window.__game?.memory()?.geometries ?? 0);

/** GPU geometry count once two samples in a row agree (scene fully rendered). */
async function settledGeometryCount(page: Page): Promise<number> {
  let last = -1;
  await expect
    .poll(
      async () => {
        const now = await geometryCount(page);
        const stable = now > 0 && now === last;
        last = now;
        return stable;
      },
      { timeout: 30000 },
    )
    .toBe(true);
  return last;
}

function presser(info: TestInfo): (target: ReturnType<Page['locator']>) => Promise<void> {
  return info.project.use.hasTouch === true ? (t) => t.tap() : (t) => t.click();
}

async function switchPlayerFromSettings(
  page: Page,
  press: (target: ReturnType<Page['locator']>) => Promise<void>,
): Promise<void> {
  await press(page.locator('#settings'));
  await waitDialogSettled(page);
  await press(page.locator('#switch-player'));
  await expect(page.locator('#profile-picker')).toBeVisible();
}

/** Current player position from the live world. */
async function playerPosition(page: Page): Promise<{ x: number; z: number }> {
  const pos = await page.evaluate(() => {
    const p = window.__parity?.player.position;
    return p ? { x: p.x, z: p.z } : null;
  });
  if (!pos) throw new Error('no live player position');
  return pos;
}

/** Tap a ground point so the player starts walking toward it. */
async function startWalking(page: Page, x: number, z: number): Promise<void> {
  const point = await page.evaluate(([tx, tz]: [number, number]) => window.__game?.point(tx, tz), [
    x,
    z,
  ] as [number, number]);
  if (!point?.visible) throw new Error('walk target not projectable');
  await page.evaluate(
    ({ sx, sy }) =>
      (window.__parity as unknown as { moveToScreen(x: number, y: number): void }).moveToScreen(
        sx,
        sy,
      ),
    { sx: point.x, sy: point.y },
  );
}

test('grade-1 profile shows the girl model; grade-3 shows the boy model', async ({
  page,
}, info) => {
  await page.goto('/');
  await waitForStoreBoot(page, { keepPicker: true });
  await pickProfile(page, YOUNGER);
  await expect(page.locator('#avatar-face')).toHaveText('👧');
  await expectModel(page, GIRL_SHIRT, BOY_SHIRT);

  const press = presser(info);
  await switchPlayerFromSettings(page, press);
  await pickProfile(page, OLDER);
  await expect(page.locator('#avatar-face')).toHaveText('👦');
  await expectModel(page, BOY_SHIRT, GIRL_SHIRT);
});

test('switching profiles mid-walk keeps the destination and leaks no geometry', async ({
  page,
}, info) => {
  const press = presser(info);
  await page.goto('/');
  await waitForStoreBoot(page, { keepPicker: true });
  await pickProfile(page, OLDER);
  await press(page.locator('#play'));
  await expect(page.locator('body')).toHaveClass(/playing/);
  await page.evaluate(() => window.__game?.teleport(-6, 6));
  await page.evaluate(() => window.__game?.settleCamera());
  const geoBefore = await settledGeometryCount(page);
  const target = { x: 2, z: 2 };
  await startWalking(page, target.x, target.z);
  // Confirm the walk started (player moved away from the teleport point).
  await expect
    .poll(
      async () => {
        const p = await playerPosition(page);
        return Math.hypot(p.x + 6, p.z - 6);
      },
      { timeout: 20000 },
    )
    .toBeGreaterThan(0.5);
  const before = await playerPosition(page);

  // Switch to the girl profile mid-walk (world pauses under the dialogs). Her home
  // is the English island, so the village welcome hides behind it; the world and
  // its walk target stay alive underneath.
  await switchPlayerFromSettings(page, press);
  await pickProfile(page, YOUNGER);
  await expect(page.locator('#play')).toHaveText(/Bắt đầu phiêu lưu/);
  await expect(page.locator('#avatar-face')).toHaveText('👧');
  await expectModel(page, GIRL_SHIRT, BOY_SHIRT);
  await expect
    .poll(() => geometryCount(page), { timeout: 30000 })
    .toBeLessThanOrEqual(geoBefore + 3);

  // Switch back to the boy: the village welcome returns, and the walk resumes
  // toward the same tap target — the destination survived both swaps.
  await switchPlayerFromSettings(page, press);
  await pickProfile(page, OLDER);
  await expect(page.locator('#play')).toHaveText(/Tiếp tục phiêu lưu/);
  await expect(page.locator('#avatar-face')).toHaveText('👦');
  await expectModel(page, BOY_SHIRT, GIRL_SHIRT);
  await expect
    .poll(() => geometryCount(page), { timeout: 30000 })
    .toBeLessThanOrEqual(geoBefore + 3);

  await press(page.locator('#play'));
  await expect(page.locator('body')).toHaveClass(/playing/);
  await expect
    .poll(
      async () => {
        const after = await playerPosition(page);
        return Math.hypot(after.x - target.x, after.z - target.z);
      },
      { timeout: 30000 },
    )
    .toBeLessThan(Math.hypot(before.x - target.x, before.z - target.z));
});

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

type ModelProbe = {
  meshes: number;
  visible: number;
  triangles: number;
  colors: number[];
};

/** Meshes, triangles and material colours of the player model in the live scene. */
const modelProbe = (): ModelProbe => {
  const world = window.__parity as unknown as {
    player: import('three').Object3D;
  };
  const meshes: import('three').Mesh[] = [];
  world.player.traverse((node) => {
    if ((node as import('three').Mesh).isMesh) meshes.push(node as import('three').Mesh);
  });
  const triangles = meshes.reduce((sum, m) => {
    const g = m.geometry;
    return sum + (g.index ? g.index.count / 3 : g.getAttribute('position').count / 3);
  }, 0);
  const colors = [
    ...new Set(
      meshes.map((m) => (m.material as import('three').MeshStandardMaterial).color.getHex()),
    ),
  ];
  return {
    meshes: meshes.length,
    visible: meshes.filter((m) => m.visible).length,
    triangles,
    colors,
  };
};

const probeModel = (page: Page): Promise<ModelProbe> => page.evaluate(modelProbe);

/** Median GPU geometry count over a few samples (settled scene, camera still). */
async function geometryCount(page: Page): Promise<number> {
  const samples: number[] = [];
  for (let i = 0; i < 3; i++) {
    samples.push((await page.evaluate(() => window.__game?.memory()))?.geometries ?? 0);
    await page.waitForTimeout(300);
  }
  return samples.sort((a, b) => a - b)[1] as number;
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
  test.skip(
    info.project.name !== 'desktop-chromium' && info.project.name !== 'tablet-portrait',
    'avatar model check',
  );
  await page.goto('/');
  await waitForStoreBoot(page, { keepPicker: true });
  await pickProfile(page, YOUNGER);
  await expect(page.locator('#avatar-face')).toHaveText('👧');
  await page.waitForTimeout(1500);
  const girl = await probeModel(page);
  expect(girl).toEqual({
    meshes: 15,
    visible: 15,
    triangles: 520,
    colors: expect.arrayContaining([GIRL_SHIRT]),
  });
  expect(girl.colors).not.toContain(BOY_SHIRT);

  const press = presser(info);
  await switchPlayerFromSettings(page, press);
  await pickProfile(page, OLDER);
  await expect(page.locator('#avatar-face')).toHaveText('👦');
  await page.waitForTimeout(1500);
  const boy = await probeModel(page);
  expect(boy).toEqual({
    meshes: 14,
    visible: 13,
    triangles: 508,
    colors: expect.arrayContaining([BOY_SHIRT]),
  });
  expect(boy.colors).not.toContain(GIRL_SHIRT);
});

test('switching profiles mid-walk keeps the destination and leaks no geometry', async ({
  page,
}, info) => {
  test.skip(
    info.project.name !== 'desktop-chromium' && info.project.name !== 'tablet-portrait',
    'avatar swap check',
  );
  const press = presser(info);
  await page.goto('/');
  await waitForStoreBoot(page, { keepPicker: true });
  await pickProfile(page, OLDER);
  await press(page.locator('#play'));
  await expect(page.locator('body')).toHaveClass(/playing/);
  await page.evaluate(() => window.__game?.teleport(-6, 6));
  await page.evaluate(() => window.__game?.settleCamera());
  const geoBefore = await geometryCount(page);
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
  await page.waitForTimeout(1500);
  const girl = await probeModel(page);
  expect(girl.meshes).toBe(15);
  expect(girl.triangles).toBe(520);
  expect(await geometryCount(page)).toBeLessThanOrEqual(geoBefore + 3);

  // Switch back to the boy: the village welcome returns, and the walk resumes
  // toward the same tap target — the destination survived both swaps.
  await switchPlayerFromSettings(page, press);
  await pickProfile(page, OLDER);
  await expect(page.locator('#play')).toHaveText(/Tiếp tục phiêu lưu/);
  await expect(page.locator('#avatar-face')).toHaveText('👦');
  await page.waitForTimeout(1500);
  const boy = await probeModel(page);
  expect(boy.meshes).toBe(14);
  expect(boy.triangles).toBe(508);
  expect(await geometryCount(page)).toBeLessThanOrEqual(geoBefore + 3);

  await press(page.locator('#play'));
  await expect(page.locator('body')).toHaveClass(/playing/);
  await page.waitForTimeout(1500);
  const after = await playerPosition(page);
  expect(Math.hypot(after.x - target.x, after.z - target.z)).toBeLessThan(
    Math.hypot(before.x - target.x, before.z - target.z),
  );
});

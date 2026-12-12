// Tap-to-move across the finished bridge routes via the bridge mouths, and
// holding a key/joystick into the river shows VLM's bridge hint instead of
// standing still. The stuck verdict is a fraction of the attempted step, so
// the same push gives the same answer at any frame rate. Tap-only on tablet;
// the keyboard hint is desktop-only (no keys on a tablet), the joystick hint
// is tablet-only.
import { type Page, type TestInfo, test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitForStoreBoot } from './legacy-live-save-fixtures';

test.describe.configure({ timeout: SLOW_TEST_MS });

const tapOrClick = async (page: Page, selector: string, touch: boolean): Promise<void> => {
  const locator = page.locator(selector);
  if (touch) await locator.tap();
  else await locator.click();
};

/** Drags the canvas horizontally: yaw -= dx * 0.006 (world-input). */
async function dragYaw(page: Page, dx: number): Promise<void> {
  const box = await page.locator('canvas').first().boundingBox();
  if (!box) throw new Error('no canvas');
  const startX = box.x + box.width / 2;
  const startY = box.y + box.height / 2;
  await page.mouse.move(startX, startY);
  await page.mouse.down();
  await page.mouse.move(startX + dx, startY, { steps: 10 });
  await page.mouse.up();
}

async function play(page: Page, lang?: 'en', questComplete = false): Promise<void> {
  await page.goto('/');
  if (lang) {
    // Settings are read at boot, so set them before the (second) load.
    await page.evaluate(() =>
      localStorage.setItem('math3d.settings', JSON.stringify({ lang: 'en' })),
    );
    await page.goto('/');
  }
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').click();
  await expect(page.locator('body')).toHaveClass(/playing/);
  await page.evaluate(
    (qc) => window.__game?.seedProgress({ bridgeComplete: true, questComplete: qc }),
    questComplete,
  );
  await page.evaluate(() => window.__game?.settleCamera());
}

/** The player's current ground position, for the tap helpers. */
async function playerPosition(page: Page): Promise<{ x: number; z: number }> {
  const pos = await page.evaluate(() => {
    const p = window.__parity?.player.position;
    return p ? { x: p.x, z: p.z } : undefined;
  });
  if (!pos) throw new Error('no player position');
  return pos;
}

/** Far-bank tap candidates, near first. Off-axis only (|z| >= 4): a near-axis
 * tap passes even when the player only slides along the bank, so it proves
 * nothing about the route. The closest points (just past the east mouth)
 * project lowest, which is what fits on the narrow mobile-pixel screen. */
const FAR_BANK_CANDIDATES = [
  [12, 4],
  [12, 6],
  [13, 5],
  [12, -4],
  [12, -6],
  [13, -5],
  [14, 5],
  [16, 5],
  [18, 4],
  [20, 6],
  [14, -5],
  [16, -4],
  [20, -5],
] as const;

/** West-bank tap candidates, near first (off-axis only). */
const WEST_BANK_CANDIDATES = [
  [0, 5],
  [0, -5],
  [-2, 4],
  [-2, -4],
  [-4, 5],
  [-4, -5],
  [-6, 6],
] as const;

/**
 * Taps a far-bank point and returns its world coordinates. Only candidates on
 * the same z side as the start are tried: sliding along the bank on main
 * cannot cross the bridge gap from there, so the test is red without the
 * waypoint routing. The first candidate the tap actually reaches is the one
 * that counts — a tap that lands on the ground but starts no walk is a real
 * failure, not a reason to try another point.
 */
async function tapFarBank(
  page: Page,
  touch: boolean,
  testInfo: TestInfo,
): Promise<{
  world: { x: number; z: number };
}> {
  // Default yaw 0.57 looks south-west; facing east needs yaw -π/2 (drag +357 px).
  await dragYaw(page, 180);
  await dragYaw(page, 177);
  await page.evaluate(() => window.__game?.settleCamera());
  const start = await playerPosition(page);
  const candidates = FAR_BANK_CANDIDATES.filter(([, z]) => Math.sign(z) === Math.sign(start.z));
  for (const [x, z] of candidates) {
    const screen = await visibleCanvasPoint(page, x, z);
    if (!screen) continue;
    if (touch) await page.touchscreen.tap(screen.x, screen.y);
    else await page.mouse.click(screen.x, screen.y);
    await page.waitForTimeout(5000);
    const now = await playerPosition(page);
    if (Math.hypot(now.x - start.x, now.z - start.z) > 0.1) {
      testInfo.annotations.push({ type: 'tap-point', description: `far bank (${x}, ${z})` });
      return { world: { x, z } };
    }
    throw new Error(`far-bank tap (${x}, ${z}) hit the ground but started no walk`);
  }
  throw new Error('no far-bank tap started a walk');
}

/** Taps a west-bank village point (same single-attempt rule as the far bank). */
async function tapWestBank(
  page: Page,
  touch: boolean,
  testInfo: TestInfo,
): Promise<{
  world: { x: number; z: number };
}> {
  // Default yaw 0.57 looks south-west; facing west needs yaw +π/2 (drag −164 px).
  await dragYaw(page, -82);
  await dragYaw(page, -82);
  await page.evaluate(() => window.__game?.settleCamera());
  const start = await playerPosition(page);
  const candidates = WEST_BANK_CANDIDATES.filter(([, z]) => Math.sign(z) === Math.sign(start.z));
  for (const [x, z] of candidates) {
    const screen = await visibleCanvasPoint(page, x, z);
    if (!screen) continue;
    if (touch) await page.touchscreen.tap(screen.x, screen.y);
    else await page.mouse.click(screen.x, screen.y);
    await page.waitForTimeout(5000);
    const now = await playerPosition(page);
    if (Math.hypot(now.x - start.x, now.z - start.z) > 0.1) {
      testInfo.annotations.push({ type: 'tap-point', description: `west bank (${x}, ${z})` });
      return { world: { x, z } };
    }
    throw new Error(`west-bank tap (${x}, ${z}) hit the ground but started no walk`);
  }
  throw new Error('no west-bank tap started a walk');
}

/**
 * A ground point the tap actually reaches: visible, below the top HUD, and
 * with the canvas (not a HUD button or panel) on top at that screen point.
 * On tablet-portrait the far-bank point from the village start lands under the
 * quest panel header, so the tap would never reach the ground.
 */
async function visibleCanvasPoint(
  page: Page,
  x: number,
  z: number,
): Promise<{ x: number; y: number } | null> {
  const point = await page.evaluate((p) => window.__game?.point(p.x, p.z), { x, z });
  if (!point?.visible || point.y <= 100) return null;
  const onCanvas = await page.evaluate((p) => {
    const el = document.elementFromPoint(p.x, p.y);
    return el?.tagName === 'CANVAS';
  }, point);
  return onCanvas ? point : null;
}

/**
 * Holds the touch joystick at a pixel offset from the pad centre: (0, -34)
 * is straight forward, (5, -34) mostly forward with a slight right skew.
 * With the camera facing east that pushes the player into the river at ~8°
 * off straight, the way a child on a tablet naturally holds it — not forced
 * perpendicular.
 */
async function holdJoystick(page: Page, dx = 5, dy = -34): Promise<void> {
  const pad = page.locator('#joystick');
  await expect(pad).toBeVisible();
  const box = await pad.boundingBox();
  if (!box) throw new Error('no joystick box');
  const startX = box.x + box.width / 2;
  const startY = box.y + box.height / 2;
  await page.mouse.move(startX, startY);
  await page.mouse.down();
  // One jump, not a stepped drag: each step is a round-trip on a slow
  // machine, and the child slides along the bank while the stick is still
  // travelling — the default-camera hint test measures drift from the placed
  // point, so the stick must be at its offset before the child has slid far.
  await page.mouse.move(startX + dx, startY + dy, { steps: 1 });
}

/**
 * Records the player's drift from (sx, sz) at the exact moment the toast
 * first shows the river hint. A MutationObserver on the toast (always in the
 * DOM, hidden until a message shows) reads the position in the same page task
 * that sees the hint text, so a fast machine cannot slide the child past 1
 * unit between the toast appearing and the test reading the position — the old
 * poll read the toast, then the position in a separate round-trip, and the
 * child slid ~6 units/second in between. Install BEFORE holding the
 * key/joystick, then poll for the recorded value.
 */
async function armToastDrift(page: Page, sx: number, sz: number): Promise<void> {
  await page.evaluate(
    ({ x, z }) => {
      const toast = document.querySelector('#toast');
      if (!toast) throw new Error('no toast element');
      if ((toast.textContent ?? '').includes('Cầu ở phía trước')) {
        throw new Error('hint already showing before the input is held');
      }
      const win = window as unknown as { __toastDrift?: number };
      win.__toastDrift = undefined;
      const record = () => {
        if (win.__toastDrift !== undefined) return;
        if (!(toast.textContent ?? '').includes('Cầu ở phía trước')) return;
        const p = window.__parity?.player.position;
        if (!p) return;
        win.__toastDrift = Math.hypot(p.x - x, p.z - z);
      };
      record();
      new MutationObserver(record).observe(toast, {
        attributes: true,
        childList: true,
        characterData: true,
        subtree: true,
      });
    },
    { x: sx, z: sz },
  );
}

/** The drift recorded by armToastDrift, undefined until the toast shows the hint. */
async function toastDrift(page: Page): Promise<number | undefined> {
  return page.evaluate(() => (window as unknown as { __toastDrift?: number }).__toastDrift);
}

/** Waits until the player stands within 1 unit of (x, z) — the route itself, not just the area. */
async function waitForPosition(page: Page, x: number, z: number): Promise<void> {
  await expect
    .poll(
      async () => {
        const pos = await page.evaluate(() => {
          const p = window.__parity?.player.position;
          return p ? { x: p.x, z: p.z } : undefined;
        });
        return pos ? Math.hypot(pos.x - x, pos.z - z) : Number.POSITIVE_INFINITY;
      },
      { timeout: 200_000 },
    )
    .toBeLessThan(1);
}

/**
 * Waits for the far-bank area name, then closes the quest-complete dialog if it
 * opened mid-crossing (it pauses the world and wipes the walk target, so the
 * player stops on the far bank — the area name already proves the crossing).
 * Only for the first-crossing case; position checks seed the quest complete.
 */
async function waitForFirstCrossing(
  page: Page,
  touch: boolean,
  areaName: string,
  questTitle: string,
): Promise<void> {
  for (let guard = 0; guard < 180; guard++) {
    if ((await page.locator('#area-name').textContent()) === areaName) break;
    await page.waitForTimeout(500);
  }
  await expect(page.locator('#area-name')).toHaveText(areaName);
  await page.waitForTimeout(500);
  const dialog = page.locator('#dialog');
  if ((await dialog.getAttribute('open')) !== null) {
    await expect(page.locator('#dialog-title')).toHaveText(questTitle);
    await tapOrClick(page, '#keep-playing', touch);
    await expect(dialog).not.toHaveAttribute('open', '');
  }
}

test('tap-to-move crosses the finished bridge to the far bank', async ({ page }, testInfo) => {
  const touch = testInfo.project.name !== 'desktop-chromium';
  await play(page);
  await page.evaluate(() => window.__game?.teleport(-5, 3));
  await page.evaluate(() => window.__game?.settleCamera());
  await tapFarBank(page, touch, testInfo);
  await waitForFirstCrossing(page, touch, 'Khu Vườn Bên Sông', 'Bạn đã làm được rồi!');
});

test('tap-to-move crosses the finished bridge in English mode', async ({ page }, testInfo) => {
  const touch = testInfo.project.name !== 'desktop-chromium';
  await play(page, 'en', true);
  await page.evaluate(() => window.__game?.teleport(-5, 3));
  await page.evaluate(() => window.__game?.settleCamera());
  const { world } = await tapFarBank(page, touch, testInfo);
  await waitForPosition(page, world.x, world.z);
});

test('holding east at the river shows VLM’s bridge hint', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop-chromium', 'keys are a desktop input');
  await play(page);
  await page.evaluate(() => window.__game?.teleport(3.5, 6.2));
  await page.evaluate(() => window.__game?.settleCamera());
  // Face east (yaw 0) so holding D pushes straight into the river, not along it.
  await dragYaw(page, 95);
  await page.keyboard.down('d');
  try {
    await expect(page.locator('#toast')).toContainText('Cầu ở phía trước', {
      timeout: 60_000,
    });
  } finally {
    await page.keyboard.up('d');
  }
});

test('tap-to-move crosses from the village start to the far bank', async ({ page }, testInfo) => {
  // Narrow portrait only: from the village the only same-side far-bank point
  // on the canvas sits under the quest panel's touch area, so the tap never
  // starts a walk. Desktop and tablet still cover this crossing.
  test.skip(
    testInfo.project.name === 'mobile-pixel',
    'quest panel covers the only same-side tap point on narrow portrait',
  );
  const touch = testInfo.project.name !== 'desktop-chromium';
  await play(page, undefined, true);
  await page.evaluate(() => window.__game?.teleport(-6, 6));
  await page.evaluate(() => window.__game?.settleCamera());
  const { world } = await tapFarBank(page, touch, testInfo);
  await waitForPosition(page, world.x, world.z);
});

test('tap-to-move crosses back from the far bank to the village', async ({ page }, testInfo) => {
  // Narrow portrait only: from the far bank the only same-side west-bank
  // point on the canvas sits under the quest panel's touch area, so the tap
  // never starts a walk. Desktop and tablet still cover this crossing.
  test.skip(
    testInfo.project.name === 'mobile-pixel',
    'quest panel covers the only same-side tap point on narrow portrait',
  );
  const touch = testInfo.project.name !== 'desktop-chromium';
  // The quest is already crossed once, so no quest-complete dialog mid-crossing.
  await play(page, undefined, true);
  await page.evaluate(() => window.__game?.teleport(13, 2));
  await page.evaluate(() => window.__game?.settleCamera());
  const { world } = await tapWestBank(page, touch, testInfo);
  await waitForPosition(page, world.x, world.z);
});

test('tap-to-move from next to VLM still reaches the far bank', async ({ page }, testInfo) => {
  const touch = testInfo.project.name !== 'desktop-chromium';
  await play(page, undefined, true);
  await page.evaluate(() => window.__game?.teleport(-4.5, 3));
  await page.evaluate(() => window.__game?.settleCamera());
  const { world } = await tapFarBank(page, touch, testInfo);
  await waitForPosition(page, world.x, world.z);
});

test('holding east with a skewed camera still shows the hint', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop-chromium', 'keys are a desktop input');
  await play(page);
  await page.evaluate(() => window.__game?.teleport(3.5, 6.2));
  await page.evaluate(() => window.__game?.settleCamera());
  // Only partway to east (yaw ~0.23, ~13° off straight): the old per-frame
  // threshold missed this, the ratio measure catches it.
  await dragYaw(page, 60);
  await page.keyboard.down('d');
  try {
    await expect(page.locator('#toast')).toContainText('Cầu ở phía trước', {
      timeout: 60_000,
    });
  } finally {
    await page.keyboard.up('d');
  }
});

test('holding the joystick into the river shows the hint on tablet', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === 'desktop-chromium', 'the joystick is a tablet input');
  await play(page);
  await page.evaluate(() => window.__game?.teleport(3.5, 6.2));
  await page.evaluate(() => window.__game?.settleCamera());
  // Face east, then hold the stick forward with a natural slight skew.
  await dragYaw(page, 180);
  await dragYaw(page, 177);
  await holdJoystick(page);
  try {
    await expect(page.locator('#toast')).toContainText('Cầu ở phía trước', {
      timeout: 60_000,
    });
  } finally {
    await page.mouse.up();
  }
});

test('the river hint reads in English in English mode', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop-chromium', 'keys are a desktop input');
  await play(page, 'en');
  await page.evaluate(() => window.__game?.teleport(3.5, 6.2));
  await page.evaluate(() => window.__game?.settleCamera());
  await dragYaw(page, 95);
  await page.keyboard.down('d');
  try {
    await expect(page.locator('#toast')).toContainText('The bridge is just ahead', {
      timeout: 60_000,
    });
  } finally {
    await page.keyboard.up('d');
  }
});

test('holding D at the default camera still shows the hint', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop-chromium', 'keys are a desktop input');
  await play(page);
  // North bank, no dragYaw: at the default yaw 0.57, D pushes toward the
  // river and away from the bridge, so the hint must come at once — not
  // after sliding to the map corner. The gate is game space, not the clock:
  // when the toast shows, the child must still be within 1 of the placed
  // point (the old corner-slide drifted ~40 units before showing it, so it
  // stays red there). The drift is recorded by a MutationObserver at the
  // moment the toast shows, not read by the poll afterwards. The clock
  // timeout is wide because SwiftShader can run ~1 frame/second on this
  // machine.
  await page.evaluate(() => window.__game?.teleport(3.5, -6.2));
  await page.evaluate(() => window.__game?.settleCamera());
  await armToastDrift(page, 3.5, -6.2);
  await page.keyboard.down('d');
  try {
    await expect
      .poll(async () => (await toastDrift(page)) ?? 999, { timeout: 60_000 })
      .toBeLessThanOrEqual(1);
  } finally {
    await page.keyboard.up('d');
  }
});

test('holding the joystick at the default camera shows the hint on tablet', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name === 'desktop-chromium', 'the joystick is a tablet input');
  await play(page);
  await page.evaluate(() => window.__game?.teleport(3.5, 6.2));
  await page.evaluate(() => window.__game?.settleCamera());
  // No dragYaw: at the default yaw 0.57, holding the stick down-right pushes
  // toward the river and away from the bridge (world joystick about (1, 0.5)).
  // The hint must come at once, so the gate is game space (see the D-key
  // case): within 1 of the placed point when the toast shows, with a wide
  // clock timeout. The drift is recorded by a MutationObserver at the moment
  // the toast shows, not read by the poll afterwards.
  await armToastDrift(page, 3.5, 6.2);
  await holdJoystick(page, 7, 33);
  try {
    await expect
      .poll(async () => (await toastDrift(page)) ?? 999, { timeout: 60_000 })
      .toBeLessThanOrEqual(1);
  } finally {
    await page.mouse.up();
  }
});

const touchButtonProjects = ['mobile-pixel', 'tablet-portrait'];

/**
 * Lets the world run `n` frames. The interact button is refreshed from the world's frame
 * hook, so a "stays hidden" check must not run before those frames have happened: the
 * button is hidden by default and would pass without the rule ever being evaluated.
 */
async function worldFrames(page: Page, n = 12): Promise<void> {
  await page.evaluate(
    (frames) =>
      new Promise<void>((resolve) => {
        let seen = 0;
        const tick = () => (++seen >= frames ? resolve() : requestAnimationFrame(tick));
        requestAnimationFrame(tick);
      }),
    n,
  );
}

/**
 * True when taps land on the button over at least `size` x `size` px around its centre:
 * the centre and the four points half a size away all hit the button, so nothing covers
 * it and its tap area (which may be larger than the drawn box) is big enough.
 */
async function tapAreaAtLeast(page: Page, selector: string, size: number): Promise<boolean> {
  const box = await page.locator(selector).boundingBox();
  if (!box) return false;
  const half = size / 2 - 0.5;
  return page.evaluate(
    ([cx, cy, reach, sel]: [number, number, number, string]) =>
      [
        { dx: 0, dy: 0 },
        { dx: -reach, dy: 0 },
        { dx: reach, dy: 0 },
        { dx: 0, dy: -reach },
        { dx: 0, dy: reach },
      ].every(({ dx, dy }) => document.elementFromPoint(cx + dx, cy + dy)?.closest(sel) !== null),
    [box.x + box.width / 2, box.y + box.height / 2, half, selector] as [
      number,
      number,
      number,
      string,
    ],
  );
}

test('the Qua cầu button shows near the west mouth and walks to the east bank', async ({
  page,
}, testInfo) => {
  test.skip(
    !touchButtonProjects.includes(testInfo.project.name),
    'the Qua cầu button is touch-only',
  );
  const touch = testInfo.project.name !== 'desktop-chromium';
  // The quest is already complete, so no quest-complete dialog opens mid-crossing.
  await play(page, undefined, true);
  await page.evaluate(() => window.__game?.teleport(3, 5));
  await page.evaluate(() => window.__game?.settleCamera());
  const button = page.locator('#interact');
  await expect(button).toBeVisible();
  await expect(button).toContainText('Qua cầu');
  expect(await tapAreaAtLeast(page, '#interact', 48)).toBe(true);
  await tapOrClick(page, '#interact', touch);
  await waitForPosition(page, 13, 0);
  // On the east bank the button offers the return trip.
  await expect(button).toBeVisible();
  await expect(button).toContainText('Qua cầu');
});

test('the Qua cầu button shows near the east mouth and walks back to the west bank', async ({
  page,
}, testInfo) => {
  test.skip(
    !touchButtonProjects.includes(testInfo.project.name),
    'the Qua cầu button is touch-only',
  );
  const touch = testInfo.project.name !== 'desktop-chromium';
  await play(page, undefined, true);
  await page.evaluate(() => window.__game?.teleport(11, 5));
  await page.evaluate(() => window.__game?.settleCamera());
  const button = page.locator('#interact');
  await expect(button).toBeVisible();
  await expect(button).toContainText('Qua cầu');
  await tapOrClick(page, '#interact', touch);
  await waitForPosition(page, 1, 0);
  const pos = await playerPosition(page);
  expect(pos.x).toBeLessThanOrEqual(4);
});

test('the Qua cầu button hides at the spawn (-6, 6)', async ({ page }, testInfo) => {
  test.skip(
    !touchButtonProjects.includes(testInfo.project.name),
    'the Qua cầu button is touch-only',
  );
  await play(page, undefined, true);
  await page.evaluate(() => window.__game?.teleport(-6, 6));
  await page.evaluate(() => window.__game?.settleCamera());
  await worldFrames(page);
  await expect(page.locator('#interact')).toBeHidden();
});

test('the Qua cầu button hides while the bridge is unfinished', async ({ page }, testInfo) => {
  test.skip(
    !touchButtonProjects.includes(testInfo.project.name),
    'the Qua cầu button is touch-only',
  );
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').click();
  await expect(page.locator('body')).toHaveClass(/playing/);
  await page.evaluate(() => window.__game?.settleCamera());
  await page.evaluate(() => window.__game?.teleport(3, 5));
  await page.evaluate(() => window.__game?.settleCamera());
  await worldFrames(page);
  await expect(page.locator('#interact')).toBeHidden();
});

test('the Qua cầu button hides while the child stands on the bridge', async ({
  page,
}, testInfo) => {
  test.skip(
    !touchButtonProjects.includes(testInfo.project.name),
    'the Qua cầu button is touch-only',
  );
  await play(page, undefined, true);
  // First on the bank, where the button shows: proves the frames below really re-decide it.
  await page.evaluate(() => window.__game?.teleport(3, 5));
  await page.evaluate(() => window.__game?.settleCamera());
  await expect(page.locator('#interact')).toContainText('Qua cầu');
  await page.evaluate(() => window.__game?.teleport(7, 0));
  await page.evaluate(() => window.__game?.settleCamera());
  await worldFrames(page);
  await expect(page.locator('#interact')).toBeHidden();
});

test('the button reads "Cross the bridge" in English', async ({ page }, testInfo) => {
  test.skip(
    !touchButtonProjects.includes(testInfo.project.name),
    'the Qua cầu button is touch-only',
  );
  await play(page, 'en', true);
  await page.evaluate(() => window.__game?.teleport(3, 5));
  await page.evaluate(() => window.__game?.settleCamera());
  await expect(page.locator('#interact')).toContainText('Cross the bridge');
});

test('the Qua cầu button never shows on desktop', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop-chromium', 'desktop only');
  await play(page, undefined, true);
  await page.evaluate(() => window.__game?.teleport(3, 5));
  await page.evaluate(() => window.__game?.settleCamera());
  await worldFrames(page);
  await expect(page.locator('#interact')).toBeHidden();
});

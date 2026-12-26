// A double tap on a button that opens a dialog or another screen counts
// once: the second tap must not press whatever button, or place on the map,
// has just appeared under the finger. The two taps go through CDP 90 ms apart
// with no await between them. A click that reaches the document in the bubble
// phase is one the game counted; a held tap is stopped on the way down.
import { type Page, test } from '@playwright/test';
import { answerRight, islandTotal, nextRound } from './island-run-play-helpers';
import {
  expect,
  SLOW_TEST_MS,
  waitDialogSettled,
  waitForStoreBoot,
} from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS * 3 });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'touches with their own time stamps, once');
});

const FRAMES = [
  { width: 375, height: 667 },
  { width: 667, height: 375 },
  { width: 844, height: 390 },
  { width: 834, height: 1194 },
] as const;

let touchId = 0;

/** What the finger has pressed since `watchCounted`: every click, and those the game counted. */
type Watched = Window & { __clicks: number; __counted: string[] };

async function watchCounted(page: Page): Promise<void> {
  await page.evaluate(() => {
    const watched = window as unknown as Watched;
    watched.__clicks = 0;
    watched.__counted = [];
    document.addEventListener('click', (event) => (watched.__clicks += event.detail && 1), true);
    document.addEventListener('click', (event) => {
      if (!event.detail) return;
      const pressed = (event.target as Element).closest?.('button, #map-canvas');
      if (!pressed) return;
      const name =
        pressed.id || `${pressed.className} "${(pressed.textContent ?? '').trim().slice(0, 24)}"`;
      watched.__counted.push(name);
    });
  });
}

/**
 * Where the finger comes down: `below` the middle (px), or at the button's `edge`, the last place to
 * the right that is still on it, for a button takes taps a little outside of what is drawn. And how
 * far down the second tap slips.
 */
type Finger = { below?: number; edge?: boolean; slip?: number };

/** Double-tap `selector`; return what the game counted. */
async function doubleTap(
  page: Page,
  selector: string,
  { below = 0, edge = false, slip = 0 }: Finger = {},
): Promise<string[] | null> {
  const target = page.locator(selector).first();
  if (!(await target.isVisible().catch(() => false))) return null;
  await page.waitForTimeout(700);
  // On a slow machine a screen may still be opening: wait until its button stands still.
  await target.tap({ trial: true });
  const box = await target.boundingBox();
  if (!box) return null;
  await page.evaluate(() => {
    const watched = window as unknown as Watched;
    watched.__clicks = 0;
    watched.__counted.length = 0;
  });
  const y = box.y + box.height / 2 + below;
  const x = await target.evaluate(
    (button, [middle, y, atEdge]) => {
      let x = middle;
      const takes = (x: number) => button.contains(document.elementFromPoint(x, y));
      while (atEdge && takes(x + 1)) x++;
      return atEdge ? Math.floor(x) - 1 : x; // The browser rounds the place of a touch.
    },
    [box.x + box.width / 2, y, edge] as const,
  );
  const id = ++touchId;
  const cdp = await page.context().newCDPSession(page);
  const base = await page.evaluate(() => (performance.timeOrigin + performance.now()) / 1000);
  const sends: Promise<unknown>[] = [];
  for (const [at, down] of [
    [base, 0],
    [base + 0.09, slip],
  ] as const) {
    sends.push(
      cdp.send('Input.dispatchTouchEvent', {
        type: 'touchStart',
        touchPoints: [{ x, y: y + down, id }],
        timestamp: at,
      }),
    );
    sends.push(
      cdp.send('Input.dispatchTouchEvent', {
        type: 'touchEnd',
        touchPoints: [],
        timestamp: at + 0.01,
      }),
    );
  }
  await Promise.all(sends);
  // Both clicks have come, however slow the machine is.
  await expect
    .poll(() => page.evaluate(() => (window as unknown as Watched).__clicks), {
      message: `the clicks of two taps on ${selector}`,
      timeout: 20_000,
    })
    .toBe(2);
  await page.waitForTimeout(200);
  return page.evaluate(() => (window as unknown as Watched).__counted);
}

async function closeDialog(page: Page): Promise<void> {
  if (
    await page
      .locator('#dialog[open]')
      .isVisible()
      .catch(() => false)
  ) {
    await page.keyboard.press('Escape');
    await expect(page.locator('#dialog[open]')).toBeHidden();
  }
  await page.waitForTimeout(300);
}

async function closeMap(page: Page): Promise<void> {
  if (
    await page
      .locator('#world-map:not([hidden])')
      .isVisible()
      .catch(() => false)
  ) {
    await page.locator('#close-map').click();
    await page.waitForTimeout(300);
  }
}

for (const frame of FRAMES)
  test(`a double tap into a dialog counts once at ${frame.width}x${frame.height}`, async ({
    page,
  }) => {
    await page.setViewportSize(frame);
    await page.goto('/');
    await waitForStoreBoot(page);
    await page.waitForFunction(() => '__game' in window);
    await watchCounted(page);
    const broken: string[] = [];
    const measured: string[] = [];
    const shown: string[] = [];
    const pair = async (name: string, selector: string) => {
      const counted = await doubleTap(page, selector);
      if (counted === null) {
        measured.push(`${name}: not shown`);
        return;
      }
      shown.push(name);
      measured.push(`${name}: ${counted.join(' then ') || 'nothing counted'}`);
      // The same button counted twice is the opener pressed again before its
      // screen arrived; a different button is the one that just appeared.
      if (counted.length > 1 && counted[1] !== counted[0])
        broken.push(`${name}: ${counted.join(' then ')}`);
    };

    // The welcome screen and the top bar.
    await pair('welcome book', '#learn-welcome');
    await closeDialog(page);
    await pair('welcome import', '#import-save-code');
    await closeDialog(page);
    await pair('topbar settings', '#settings');
    await pair('dialog close', '#close-dialog');
    await closeDialog(page);
    await pair('welcome play', '#play');
    await expect(page.locator('body')).toHaveClass(/playing/);

    // The HUD buttons that open a dialog or the map.
    await pair('hud map', '#open-map');
    await pair('map close', '#close-map');
    await closeMap(page);
    for (const [name, selector] of [
      ['hud minimap', '#minimap'],
      ['hud learn', '#learn'],
      ['hud help', '#help'],
      ['hud daily', '#open-daily'],
      ['hud lesson', '#open-lesson'],
      ['hud shop', '#open-shop'],
      ['hud settings', '#settings'],
    ] as const) {
      await pair(name, selector);
      await closeDialog(page);
      await closeMap(page);
    }

    // Leaving a level: the second tap lands on the world HUD.
    await page.evaluate(() => window.__game?.enterLevel('garden'));
    await expect(page.locator('.level-leave')).toBeVisible();
    await page.waitForTimeout(800);
    await pair('level leave', '.level-leave');

    // The pairs that used to press two buttons must have been tried at every size.
    expect(shown).toEqual(expect.arrayContaining(['hud map', 'hud minimap', 'hud learn']));
    expect(broken, measured.join('\n')).toEqual([]);
  });

test('a double tap on a child in "who is playing?" presses nothing behind the card', async ({
  page,
}) => {
  for (const frame of FRAMES)
    for (const card of ['.profile-card >> nth=0', '.profile-card >> nth=1']) {
      await page.setViewportSize(frame);
      await page.goto('/');
      await waitForStoreBoot(page, { keepPicker: true });
      await watchCounted(page);
      await expect(page.locator(card)).toBeVisible();
      const counted = await doubleTap(page, card);
      // The card itself takes one tap, while the child's game is being fetched.
      expect([...new Set(counted)], `${card} at ${frame.width}x${frame.height}`).toHaveLength(1);
    }
});

test('a double tap beside the cross that closes the map presses nothing behind it', async ({
  page,
}) => {
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').tap();
  await expect(page.locator('body')).toHaveClass(/playing/);
  await watchCounted(page);
  for (const frame of FRAMES) {
    await page.setViewportSize(frame);
    await page.locator('#open-map, #minimap').locator('visible=true').first().tap();
    await expect(page.locator('#close-map')).toBeVisible();
    const counted = await doubleTap(page, '#close-map', { edge: true });
    expect(counted, `at ${frame.width}x${frame.height}`).toEqual(['close-map']);
    await expect(page.locator('#world-map')).toBeHidden();
  }
});

test('a double tap on the cross that leaves a level does not load the page again', async ({
  page,
}) => {
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').tap();
  await expect(page.locator('body')).toHaveClass(/playing/);
  await watchCounted(page);
  for (const frame of FRAMES) {
    await page.setViewportSize(frame);
    await page.evaluate(() => window.__game?.enterLevel('garden'));
    await expect(page.locator('.level-leave')).toBeVisible();
    // The game's logo, a link to the start page, comes up under the cross, and is higher: a finger
    // that slips off the lower edge of the button is on the logo, too.
    await doubleTap(page, '.level-leave svg', { below: 19, slip: 5 });
    await expect.poll(() => page.evaluate(() => window.__game?.levelRunning())).toBe(false);
    expect(
      await page.evaluate(() => '__counted' in window),
      `the same page at ${frame.width}x${frame.height}`,
    ).toBe(true);
  }
});

test('the same digit twice in a hurry is two digits of the PIN', async ({ page }) => {
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window);
  await page.evaluate(() => window.__game?.seedProgress({ eCoins: 5000 }));
  await expect(page.locator('#ecoins')).toHaveText('5 000');
  await page.locator('#play').tap();
  await expect(page.locator('body')).toHaveClass(/playing/);
  await page.locator('#open-shop').tap();
  await waitDialogSettled(page);
  await page.locator('#shop-tab-rewards').tap();
  const reward = page.locator('[data-card="reward-gift-20k"]');
  await reward.locator('[data-action="ask"]').tap();
  await reward.locator('[data-action="pin-set-for-buy"]').tap();
  await watchCounted(page);
  // The pad is drawn anew after every digit: the second tap meets another button, the same key.
  await doubleTap(page, '.pin-key[data-digit="5"]');
  await expect(page.locator('.pin-dot.filled')).toHaveCount(2);
  await doubleTap(page, '.pin-erase');
  await expect(page.locator('.pin-dot.filled')).toHaveCount(0);
});

test('a double tap at the end of an English run does not start another stage', async ({ page }) => {
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play-english').tap();
  await expect(page.locator('#english-home')).toBeVisible();
  await page.locator('.english-home-card[data-stage="1"]').tap();
  await expect(page.locator('.english-run')).toBeVisible();
  const rounds = await islandTotal(page);
  for (let round = 1; round <= rounds; round++) {
    await answerRight(page, true);
    if (round < rounds) await nextRound(page, true, round + 1);
    else await page.locator('.english-next').tap();
  }
  await watchCounted(page);
  // The home comes up with its stages where the button of the finished run stood.
  const counted = await doubleTap(page, '.island-back');
  await expect(page.locator('#english-home')).toBeVisible();
  expect(counted, 'the buttons that were pressed').toHaveLength(1);
  expect(await page.evaluate(() => window.__game?.levelRunning())).toBe(false);
});

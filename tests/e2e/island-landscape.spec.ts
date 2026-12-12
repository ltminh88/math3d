// The island walk in landscape: a short phone (844×390, panel docked right,
// guide in the left column) and tablet landscape (wide asking panel). The
// guide chip, the panel, and the done card must stay inside the viewport and
// clear of each other; her projected box is checked geometrically in
// island-player-visibility.test.ts. ISLAND_SHOTS=<dir> also saves the three
// moments (first card, chip, done) for eyeballing.
import { type Page, test } from '@playwright/test';
import { answerRight, islandTotal, nextRound, tapOrClick } from './island-run-play-helpers';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { GRADE1_NAME, openAs, presser } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });
test.beforeEach(async ({ page: _page }, info) => {
  test.skip(
    !['mobile-pixel', 'tablet-landscape'].includes(info.project.name),
    'landscape island framing runs on phone landscape and tablet landscape',
  );
});

const SHOTS = process.env.ISLAND_SHOTS;
const player = (page: Page) => page.evaluate(() => window.__island?.player() ?? null);

type Box = { x: number; y: number; width: number; height: number };
function overlaps(a: Box, b: Box): boolean {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

test('chip, panel, and done card stay clear in landscape', async ({ page }, info) => {
  const press = presser(info);
  const tap = info.project.use.hasTouch === true;
  if (info.project.name === 'mobile-pixel') {
    await page.setViewportSize({ width: 844, height: 390 });
  }
  const viewport = page.viewportSize();
  if (!viewport) throw new Error('no viewport');
  const shot = async (name: string) => {
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/${info.project.name}-${name}.png` });
  };

  await openAs(page, GRADE1_NAME);
  await expect(page.locator('#english-home')).toBeVisible();
  await page.evaluate(() =>
    window.__game?.seedProgress({
      wornAvatar: {
        head: 'avatar-gold-crown',
        neck: 'avatar-striped-scarf',
        back: 'avatar-butterfly-wings',
      },
    }),
  );
  await press(page.locator('.english-home-card[data-stage="1"]'));
  await expect(page.locator('.island-panel')).toBeVisible();
  await expect(page.locator('.english-run')).toBeVisible();
  await expect.poll(async () => (await player(page))?.avatar).toBe('girl');

  const guide = page.locator('.island-guide');
  const panel = page.locator('.island-panel');
  // First question: the speech card is up and clear of the panel.
  await expect(guide).toHaveAttribute('aria-expanded', 'true');
  const cardBox = await guide.boundingBox();
  const panelBox = await panel.boundingBox();
  if (!cardBox || !panelBox) throw new Error('missing guide/panel box');
  expect(overlaps(cardBox, panelBox)).toBe(false);
  await shot('first-card');

  const total = await islandTotal(page);
  for (let round = 1; round <= total; round += 1) {
    await answerRight(page, tap);
    if (round < total) await nextRound(page, tap, round + 1);
    if (round === 1) {
      // Second question: folded to the chip, a full touch target, and the
      // run does not scroll inside the panel.
      await expect(guide).toHaveClass(/island-guide--chip/);
      const chipBox = await guide.boundingBox();
      const askingBox = await panel.boundingBox();
      if (!chipBox || !askingBox) throw new Error('missing chip/panel box');
      expect(chipBox.height).toBeGreaterThanOrEqual(44);
      expect(chipBox.width).toBeGreaterThanOrEqual(44);
      expect(overlaps(chipBox, askingBox)).toBe(false);
      const leaveBox = await page.locator('.level-leave').boundingBox();
      const zoomBox = await page.locator('.level-zoom').boundingBox();
      if (!leaveBox || !zoomBox) throw new Error('missing leave/zoom box');
      expect(Math.abs(chipBox.x - leaveBox.x)).toBeLessThanOrEqual(1);
      expect(chipBox.y).toBeGreaterThanOrEqual(leaveBox.y + leaveBox.height);
      expect(overlaps(chipBox, leaveBox)).toBe(false);
      expect(overlaps(chipBox, zoomBox)).toBe(false);
      const run = await page.evaluate(() => {
        const el = document.querySelector('.english-run');
        return el ? { scroll: el.scrollHeight, client: el.clientHeight } : null;
      });
      expect(run?.scroll).toBeLessThanOrEqual((run?.client ?? 0) + 1);
      await shot('chip');
    }
  }
  await tapOrClick(page.locator('.english-next'), tap);
  await expect(page.locator('.island-done')).toBeVisible();
  await expect.poll(async () => (await player(page))?.fraction, { timeout: 30_000 }).toBe(1);
  const doneBox = await panel.boundingBox();
  if (!doneBox) throw new Error('missing done panel box');
  expect(doneBox.x).toBeGreaterThanOrEqual(0);
  expect(doneBox.y).toBeGreaterThanOrEqual(0);
  expect(doneBox.x + doneBox.width).toBeLessThanOrEqual(viewport.width + 1);
  expect(doneBox.y + doneBox.height).toBeLessThanOrEqual(viewport.height + 1);
  await shot('done');
});

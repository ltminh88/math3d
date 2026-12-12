// The child on the CEC island: the grade-1 profile stands on the islet as
// the girl model wearing her items, a correct answer walks her one leg of
// the shore path, the end of the run leaves her at the flag, reduced
// motion puts her at the new stop at once, and entering and leaving again
// and again leaks no GPU geometry. Phone portrait and tablet portrait:
// the two shapes where the panel could hide her.
import { type Page, test } from '@playwright/test';
import {
  answerRight,
  islandAnswer,
  islandTotal,
  nextRound,
  tapOrClick,
} from './island-run-play-helpers';
import { expect, SLOW_TEST_MS, waitForStoreBoot } from './legacy-live-save-fixtures';
import { rendererMemory, settledMemory } from './settled-renderer-memory';
import { GRADE1_NAME, openAs, type Press, presser } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });
test.beforeEach(async ({ page: _page }, info) => {
  test.skip(
    !['mobile-pixel', 'tablet-portrait'].includes(info.project.name),
    'the island walk is measured on phone and tablet portrait',
  );
});

const WORN = {
  head: 'avatar-gold-crown',
  neck: 'avatar-striped-scarf',
  back: 'avatar-butterfly-wings',
};

const player = (page: Page) => page.evaluate(() => window.__island?.player() ?? null);

async function enterStageOne(page: Page, press: Press): Promise<void> {
  await openAs(page, GRADE1_NAME);
  await expect(page.locator('#english-home')).toBeVisible();
  await page.evaluate((worn) => window.__game?.seedProgress({ wornAvatar: worn }), WORN);
  await press(page.locator('.english-home-card[data-stage="1"]'));
  await expect(page.locator('.island-panel')).toBeVisible();
  await expect(page.locator('.english-run')).toBeVisible();
  await expect.poll(async () => (await player(page))?.avatar).toBe('girl');
}

test('the girl walks one leg per correct answer and ends at the flag', async ({ page }, info) => {
  const press = presser(info);
  const tap = info.project.use.hasTouch === true;
  await enterStageOne(page, press);

  const start = await player(page);
  expect(start?.avatar).toBe('girl');
  expect(start?.fraction).toBe(0);
  expect(start?.x).toBeCloseTo(-2, 2);
  expect(start?.z).toBeCloseTo(5.5, 2);
  // Everything she has on is really on the model, one mesh per item.
  expect([...(start?.wornMeshes ?? [])].sort()).toEqual(
    Object.values(WORN)
      .map((id) => `cosmetic:${id}`)
      .sort(),
  );
  expect(start?.triangles).toBeGreaterThan(0);
  expect(start?.triangles).toBeLessThan(4000);
  // The islet plus the child stays far inside the level draw-call budget.
  await expect(page.locator('.level-layer')).toHaveAttribute('data-draw-calls', /\d+/);
  const calls = await page.evaluate(() =>
    Number(document.querySelector('.level-layer')?.getAttribute('data-max-draw-calls') ?? 0),
  );
  expect(calls).toBeGreaterThan(2);
  expect(calls).toBeLessThanOrEqual(60);

  const total = await islandTotal(page);
  expect(total).toBeGreaterThan(1);
  for (let round = 1; round <= total; round += 1) {
    await answerRight(page, tap);
    // The praise is showing: the leg is already earned, Next or no Next.
    await expect.poll(async () => (await player(page))?.correct).toBe(round);
    const earned = await player(page);
    expect(earned?.target).toBeCloseTo(round / total, 6);
    if (round === 1) {
      // She really walks it: the place changes and she arrives at the stop.
      await expect
        .poll(async () => (await player(page))?.fraction, { timeout: 30_000 })
        .toBeCloseTo(1 / total, 6);
      const stop = await player(page);
      expect(stop?.walking).toBe(false);
      expect(Math.hypot((stop?.x ?? 0) + 2, (stop?.z ?? 0) - 5.5)).toBeGreaterThan(1);
    }
    if (round < total) await nextRound(page, tap, round + 1);
  }
  await tapOrClick(page.locator('.english-next'), tap);
  await expect(page.locator('.island-done')).toBeVisible();
  await expect.poll(async () => (await player(page))?.fraction, { timeout: 30_000 }).toBe(1);
  const flag = await player(page);
  expect(flag?.x).toBeCloseTo(-0.15, 2);
  expect(flag?.z).toBeCloseTo(0.15, 2);
  expect(flag?.walking).toBe(false);
});

test('reduced motion: the child is at the new stop at once', async ({ page }, info) => {
  const tap = info.project.use.hasTouch === true;
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await enterStageOne(page, presser(info));
  const total = await islandTotal(page);
  await answerRight(page, tap);
  const stop = await player(page);
  expect(stop?.correct).toBe(1);
  expect(stop?.fraction).toBeCloseTo(1 / total, 6);
  expect(stop?.walking).toBe(false);
});

test('entering and leaving with items on leaks no geometry', async ({ page }, info) => {
  const tap = info.project.use.hasTouch === true;
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').click();
  await expect(page.locator('body')).toHaveClass(/playing/);
  await page.evaluate(
    (worn) => window.__game?.seedProgress({ bridgeComplete: true, wornAvatar: worn }),
    WORN,
  );
  await page.evaluate(() => window.__game?.teleportToGate('island'));
  const interact = page.locator('#interact');
  await expect(interact).toBeVisible();
  const baseline = await settledMemory(page);
  expect(baseline.geometries).toBeGreaterThan(0);
  for (let cycle = 0; cycle < 5; cycle += 1) {
    await tapOrClick(interact, tap);
    await expect(page.locator('.island-panel')).toBeVisible();
    await expect
      .poll(async () => (await player(page))?.wornMeshes.length, { timeout: 30_000 })
      .toBe(3);
    await expect(page.locator('.level-layer')).toHaveAttribute('data-draw-calls', /\d+/);
    expect((await rendererMemory(page)).geometries).toBeGreaterThan(baseline.geometries);
    await tapOrClick(page.locator('.level-leave'), tap);
    await expect.poll(() => page.evaluate(() => window.__game?.levelRunning())).toBe(false);
  }
  await expect.poll(() => rendererMemory(page)).toEqual(baseline);
});

test('a revealed round earns no leg, and she walks the rest at the end', async ({ page }, info) => {
  const tap = info.project.use.hasTouch === true;
  await enterStageOne(page, presser(info));
  const total = await islandTotal(page);
  let revealed = false;
  for (let round = 1; round <= total; round += 1) {
    const expected = await islandAnswer(page);
    if (!expected) throw new Error('no current answer');
    // The first picture/letter grid of the run is missed on purpose:
    // wrong taps stay enabled, so three misses reveal the answer.
    if (!revealed && (expected.kind === 'letter-pick' || expected.kind === 'listen-pick-picture')) {
      // Let any leg already earned finish, so "she did not move" is exact.
      await expect.poll(async () => (await player(page))?.walking, { timeout: 30_000 }).toBe(false);
      const before = await player(page);
      const wrong = expected.index === 0 ? 1 : 0;
      for (let miss = 0; miss < 3; miss += 1) {
        await tapOrClick(page.locator('.english-choice-grid .english-choice').nth(wrong), tap);
      }
      await expect(page.locator('.english-next')).toBeVisible();
      await expect(
        page.locator('.english-choice-grid .english-choice').nth(expected.index),
      ).toHaveClass(/correct/);
      const after = await player(page);
      expect(after?.correct).toBe(before?.correct);
      expect(after?.target).toBe(before?.target);
      expect(after?.fraction).toBe(before?.fraction);
      expect(after?.x).toBe(before?.x);
      expect(after?.z).toBe(before?.z);
      revealed = true;
    } else {
      await answerRight(page, tap);
    }
    if (round < total) await nextRound(page, tap, round + 1);
  }
  expect(revealed, 'stage 1 always deals a picture or letter grid').toBe(true);
  // One leg was never earned, so she is short of the flag before the end...
  const short = await player(page);
  expect(short?.correct).toBe(total - 1);
  expect(short?.target).toBeCloseTo((total - 1) / total, 6);
  await tapOrClick(page.locator('.english-next'), tap);
  await expect(page.locator('.island-done')).toBeVisible();
  // ...and walks the rest of the way while the done card shows.
  await expect.poll(async () => (await player(page))?.fraction, { timeout: 30_000 }).toBe(1);
  const flag = await player(page);
  expect(flag?.x).toBeCloseTo(-0.15, 2);
  expect(flag?.z).toBeCloseTo(0.15, 2);
  expect(flag?.walking).toBe(false);
});

test('the speech card folds into a chip after the first question', async ({ page }, info) => {
  const press = presser(info);
  const tap = info.project.use.hasTouch === true;
  await enterStageOne(page, press);
  const guide = page.locator('.island-guide');
  // First question: the card is up, intro readable.
  await expect(guide).toHaveAttribute('aria-expanded', 'true');
  await expect(guide).not.toHaveClass(/island-guide--chip/);
  const total = await islandTotal(page);
  await answerRight(page, tap);
  await nextRound(page, tap, 2);
  // Second question: folded to the chip, a full touch target.
  await expect(guide).toHaveClass(/island-guide--chip/);
  await expect(guide).toHaveAttribute('aria-expanded', 'false');
  const chipBox = await guide.boundingBox();
  expect(chipBox?.height).toBeGreaterThanOrEqual(44);
  expect(chipBox?.width).toBeGreaterThanOrEqual(44);
  if (info.project.name === 'mobile-pixel') {
    // The island band: the panel starts at 252 (or 140 for a tall kind),
    // and the run never scrolls inside it. The chip and zoom boxes are
    // the live DOM rects the geometric visibility test copies into its
    // HUD table — asserted here so the copy cannot drift from the CSS.
    const panelBox = await page.locator('.island-panel').boundingBox();
    expect([140, 252]).toContain(Math.round(panelBox?.y ?? 0));
    // The chip's width follows the rendered text, so no absolute x or
    // width: its centre sits on the viewport centre (within a pixel of
    // rounding), and it clears the zoom group.
    const viewport = page.viewportSize();
    if (!chipBox || !viewport) throw new Error('missing chip box or viewport');
    expect(Math.abs(chipBox.x + chipBox.width / 2 - viewport.width / 2)).toBeLessThanOrEqual(1);
    expect(Math.round(chipBox.y)).toBe(16);
    expect(Math.round(chipBox.height)).toBe(44);
    const zoomBox = await page.locator('.level-zoom').boundingBox();
    if (!zoomBox) throw new Error('missing zoom box');
    expect(Math.round(zoomBox.x)).toBe(304);
    expect(Math.round(zoomBox.y)).toBe(16);
    expect(Math.round(zoomBox.width)).toBe(96);
    expect(Math.round(zoomBox.height)).toBe(44);
    expect(chipBox.x + chipBox.width).toBeLessThanOrEqual(zoomBox.x);
    const run = await page.evaluate(() => {
      const el = document.querySelector('.english-run');
      return el ? { scroll: el.scrollHeight, client: el.clientHeight } : null;
    });
    expect(run && run.scroll).toBeLessThanOrEqual((run?.client ?? 0) + 1);
  }
  // Tap reopens it for this round; the next round folds it again.
  await tapOrClick(guide, tap);
  await expect(guide).toHaveAttribute('aria-expanded', 'true');
  await expect(guide).not.toHaveClass(/island-guide--chip/);
  if (total > 2) {
    await answerRight(page, tap);
    await nextRound(page, tap, 3);
    await expect(guide).toHaveClass(/island-guide--chip/);
    await expect(guide).toHaveAttribute('aria-expanded', 'false');
  }
});

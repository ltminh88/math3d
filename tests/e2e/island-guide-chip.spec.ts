// The folded guide chip and the short phone portrait panel. The chip is
// a button: pressing its left quarter must still open the card (a shared
// press transform once slid it out from under the finger mid-press, so
// the release landed outside and no click fired). And on a short phone
// (360x740) there is no island band — measured content outgrows it — so
// the panel covers the islet for the whole run and its top edge must
// not move between asking and answered within a round.
import { type Page, test } from '@playwright/test';
import { answerRight, nextRound } from './island-run-play-helpers';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { GRADE1_NAME, openAs, presser } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN' });

/** ISLAND_SHOTS=<dir> also saves the short-portrait moments for eyeballing. */
const SHOTS = process.env.ISLAND_SHOTS;
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });

async function enterStageOne(page: Page, info: Parameters<typeof presser>[0]): Promise<void> {
  await openAs(page, GRADE1_NAME);
  await expect(page.locator('#english-home')).toBeVisible();
  await presser(info)(page.locator('.english-home-card[data-stage="1"]'));
  await expect(page.locator('.island-panel')).toBeVisible();
  await expect(page.locator('.english-run')).toBeVisible();
}

test('pressing the left quarter of the chip still opens the card', async ({ page }, info) => {
  // Phone portrait only: on desktop the chip sits at left: 16 with no
  // centring to lose, so a press there cannot go red for this bug.
  test.skip(info.project.name !== 'mobile-pixel', 'chip press is checked on phone portrait');
  const tap = info.project.use.hasTouch === true;
  await enterStageOne(page, info);
  const guide = page.locator('.island-guide');
  await answerRight(page, tap);
  await nextRound(page, tap, 2);
  await expect(guide).toHaveClass(/island-guide--chip/);
  await expect(guide).toHaveAttribute('aria-expanded', 'false');
  const box = await guide.boundingBox();
  if (!box) throw new Error('chip box missing');
  expect(box.width).toBeGreaterThanOrEqual(44);
  // A quarter in from the left edge, not the centre.
  const x = box.x + box.width * 0.25;
  const y = box.y + box.height / 2;
  // Press and hold at the quarter point: mid-press the chip must stay
  // under the pointer, its box not sliding sideways while held, and the
  // release on the same spot must still open the card.
  await page.mouse.move(x, y);
  await page.mouse.down();
  const held = await guide.boundingBox();
  if (!held) throw new Error('chip box missing while held');
  expect(Math.abs(held.x - box.x)).toBeLessThanOrEqual(2);
  await page.mouse.up();
  await expect(guide).toHaveAttribute('aria-expanded', 'true');
  await expect(guide).not.toHaveClass(/island-guide--chip/);
});

test('short phone portrait: the panel top never moves within a round', async ({ page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'short phone portrait only');
  await page.setViewportSize({ width: 360, height: 740 });
  await enterStageOne(page, info);
  const panel = page.locator('.island-panel');
  const guide = page.locator('.island-guide');
  for (let round = 1; round <= 3; round += 1) {
    const asking = await panel.boundingBox();
    if (!asking) throw new Error('panel box missing');
    // No band at this height: the panel covers the islet all run.
    expect(Math.round(asking.y)).toBe(140);
    if (SHOTS && round === 1) await page.screenshot({ path: `${SHOTS}/360x740-asking.png` });
    await answerRight(page, true);
    if (SHOTS && round === 1) await page.screenshot({ path: `${SHOTS}/360x740-answered.png` });
    const answered = await panel.boundingBox();
    if (!answered) throw new Error('panel box missing after answering');
    expect(Math.round(answered.y)).toBe(Math.round(asking.y));
    if (round === 1) {
      // The chip still folds into the top bar at this height.
      await nextRound(page, true, 2);
      await expect(guide).toHaveClass(/island-guide--chip/);
      const chip = await guide.boundingBox();
      if (!chip) throw new Error('chip box missing');
      expect(Math.round(chip.y)).toBe(16);
      // Centred in the top bar at this width too.
      expect(Math.round(chip.x)).toBe(Math.round((360 - chip.width) / 2));
      expect(chip.height).toBeGreaterThanOrEqual(44);
    } else if (round < 3) {
      await nextRound(page, true, round + 1);
    }
  }
});

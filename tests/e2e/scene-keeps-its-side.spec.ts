// On a landscape iPad the forest used to be squeezed into the low strip under the panel
// though the room beside it showed the clearing larger, and opening a hint flipped the
// scene to the other side (255 px at 1080x810). The city flipped too. Now the room is
// scored by what the camera truly gives, and a hint never changes the side.
import { type Page, test } from '@playwright/test';
import { startPlaying } from './island-run-play-helpers';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-landscape', 'sets its own frames');
});

interface Seen {
  side: string;
  x: number;
  y: number;
}

/** Where the scene's chips stand, and on which side of the panel their middle lies. */
async function sceneSeen(page: Page, panel: string, chips: string): Promise<Seen> {
  return page.evaluate(
    ({ panel, chips }) => {
      const card = document.querySelector(panel)?.getBoundingClientRect();
      const boxes = [...document.querySelectorAll(chips)].map((el) => el.getBoundingClientRect());
      if (!card || boxes.length === 0) throw new Error('no panel or no chips');
      const x = boxes.reduce((sum, b) => sum + b.x + b.width / 2, 0) / boxes.length;
      const y = boxes.reduce((sum, b) => sum + b.y + b.height / 2, 0) / boxes.length;
      return { side: x < card.left ? 'beside' : y > card.bottom ? 'below' : 'other', x, y };
    },
    { panel, chips },
  );
}

async function hintsKeepSide(
  page: Page,
  panel: string,
  chips: string,
  hintButton: string,
): Promise<void> {
  const before = await sceneSeen(page, panel, chips);
  for (let rung = 1; rung <= 3; rung++) {
    await page.locator(hintButton).click();
    await page.waitForTimeout(400);
    const now = await sceneSeen(page, panel, chips);
    expect(now.side, `hint ${rung}`).toBe(before.side);
    expect(Math.abs(now.x - before.x), `hint ${rung} jump`).toBeLessThan(160);
  }
}

for (const frame of [
  { width: 1080, height: 810 },
  { width: 1366, height: 1024 },
])
  test(`the forest keeps its side through every hint at ${frame.width}x${frame.height}`, async ({
    page,
  }) => {
    await page.setViewportSize(frame);
    await startPlaying(page);
    await page.evaluate(() => {
      window.__game?.seedProgress({ bridgeComplete: true, completedLevels: ['field'] });
      window.__game?.enterLevel('forest' as never);
    });
    await expect(page.locator('.forest-panel')).toBeVisible();
    await page.waitForTimeout(600);
    await hintsKeepSide(page, '.forest-panel', '.forest-chip', '.forest-hint-button');
  });

for (const frame of [
  { width: 1194, height: 834 },
  { width: 1080, height: 810 },
])
  test(`the city keeps its side through every hint at ${frame.width}x${frame.height}`, async ({
    page,
  }) => {
    await page.setViewportSize(frame);
    await startPlaying(page);
    await page.evaluate(async () => {
      window.__game?.seedProgress({ bridgeComplete: true, completedLevels: ['field', 'forest'] });
      await window.__game?.seedStageProgress('city', [2, 2, 2, 2, 2]);
      window.__game?.enterLevel('city' as never);
    });
    await expect(page.locator('.city-panel')).toBeVisible();
    await page.waitForTimeout(600);
    await hintsKeepSide(page, '.city-panel', '.city-chip', '.city-hint-button');
  });

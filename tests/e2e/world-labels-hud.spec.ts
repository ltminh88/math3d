// World labels must never draw over the HUD (R417 bug 2): on iPad portrait the English
// Island gate label landed under the "Luyện tập hôm nay" button at the village start.
// At spawn, no visible world label may intersect any HUD panel.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitForStoreBoot } from './legacy-live-save-fixtures';

test.describe.configure({ timeout: SLOW_TEST_MS });

async function play(page: Page): Promise<void> {
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').click();
  await expect(page.locator('body')).toHaveClass(/playing/);
  await page.evaluate(() => window.__game?.seedProgress({ bridgeComplete: true }));
  await page.evaluate(() => window.__game?.settleCamera());
  // Wait until the labels are actually projected (the world loop runs every 2nd
  // frame and is slow to start on SwiftShader; a fixed wait leaves them at 0,0
  // and the check passes vacuously). Wait on the VLM label, which stands clear of
  // the HUD — the island gate label may legitimately be hidden by the fix.
  await page.waitForFunction(() => {
    const el = document.getElementById('milo-label');
    return el && el.style.transform !== '' && !el.hidden;
  });
}

interface Box {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

interface LabelCheck {
  labels: Box[];
  blockers: Box[];
  overlaps: { label: string; blocker: string; area: number }[];
}

/** Visible world-label boxes vs the HUD chrome they must never cover. */
async function labelCheck(page: Page): Promise<LabelCheck> {
  return page.evaluate(() => {
    const rect = (el: Element): Box => {
      const r = el.getBoundingClientRect();
      return { id: el.id || el.className, x: r.x, y: r.y, width: r.width, height: r.height };
    };
    const labels = [...document.querySelectorAll('.world-label')]
      .filter((el) => !(el as HTMLElement).hidden && el.getBoundingClientRect().width > 0)
      .map(rect);
    const blockers = [...document.querySelectorAll('#hud > *')]
      .filter((el) => !el.classList.contains('world-label'))
      .filter((el) => !(el as HTMLElement).hidden && el.getBoundingClientRect().width > 0)
      .map(rect);
    const overlaps: LabelCheck['overlaps'] = [];
    for (const label of labels) {
      for (const blocker of blockers) {
        const w =
          Math.min(label.x + label.width, blocker.x + blocker.width) - Math.max(label.x, blocker.x);
        const h =
          Math.min(label.y + label.height, blocker.y + blocker.height) -
          Math.max(label.y, blocker.y);
        if (w > 0 && h > 0) overlaps.push({ label: label.id, blocker: blocker.id, area: w * h });
      }
    }
    return { labels, blockers, overlaps };
  });
}

test('no world label overlaps the HUD at the village start', async ({ page }, testInfo) => {
  test.skip(
    testInfo.project.name !== 'tablet-portrait' && testInfo.project.name !== 'mobile-pixel',
    'label/HUD overlap is checked on the two narrow portrait projects',
  );
  await play(page);
  const check = await labelCheck(page);
  await page.screenshot({ path: `world-labels-hud-${testInfo.project.name}.png` });
  expect(
    check.overlaps,
    `labels overlapping HUD: ${JSON.stringify(check.overlaps)} (labels: ${check.labels.length}, blockers: ${check.blockers.length})`,
  ).toEqual([]);
});

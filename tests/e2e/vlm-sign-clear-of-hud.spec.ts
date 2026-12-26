// On a phone held sideways the VLM sign ("VLM · Người dẫn đường") can land
// half behind the quest card and the "Ôn theo bài" button, leaving half the
// words showing. At those standings the sign must step aside or hide whole —
// never peek out. At the village start it must still be there to tap.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitForStoreBoot } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS });

interface Box {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

async function play(page: Page): Promise<void> {
  await page.setViewportSize({ width: 740, height: 360 });
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').click();
  await expect(page.locator('body')).toHaveClass(/playing/);
  await page.evaluate(() => window.__game?.seedProgress({ bridgeComplete: true }));
}

async function signAndBlockers(page: Page): Promise<{ sign: Box | null; overlaps: string[] }> {
  // Two real frames: the labels are projected in the world loop, which on a
  // software renderer can lag a fixed wait behind.
  await page.evaluate(async () => {
    const frame = () => new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)));
    await frame();
    await frame();
  });
  await page.waitForTimeout(400);
  return page.evaluate(() => {
    const rect = (el: Element): Box => {
      const r = el.getBoundingClientRect();
      return { id: el.id || el.className, x: r.x, y: r.y, width: r.width, height: r.height };
    };
    const sign = document.getElementById('milo-label');
    if (!sign || sign.hidden || sign.getBoundingClientRect().width === 0)
      return { sign: null, overlaps: [] };
    const box = rect(sign);
    const blockers: Box[] = [];
    const hudLeft = document.querySelector('.hud-left');
    if (hudLeft)
      for (const child of hudLeft.children)
        if (!(child as HTMLElement).hidden && child.getBoundingClientRect().width > 0)
          blockers.push(rect(child));
    const overlaps = blockers
      .filter((b) => {
        const w = Math.min(box.x + box.width, b.x + b.width) - Math.max(box.x, b.x);
        const h = Math.min(box.y + box.height, b.y + b.height) - Math.max(box.y, b.y);
        return w > 0 && h > 0;
      })
      .map((b) => b.id);
    return { sign: box, overlaps };
  });
}

test('the VLM sign never peeks out from behind the quest card on a sideways phone', async ({
  page,
}, info) => {
  test.skip(info.project.name !== 'mobile-pixel', '740x360 is set by the test');
  await play(page);
  await page.evaluate(() => window.__game?.settleCamera());
  const atStart = await signAndBlockers(page);
  expect(atStart.sign, 'VLM sign visible at the village start').not.toBeNull();
  expect(atStart.overlaps, 'VLM sign clear of the quest card at the start').toEqual([]);

  for (const [x, z] of [
    [6, 0],
    [12, -8],
    [20, 0],
  ] as const) {
    await page.evaluate(([px, pz]) => window.__game?.teleport(px, pz), [x, z] as const);
    await page.evaluate(() => window.__game?.settleCamera());
    const { sign, overlaps } = await signAndBlockers(page);
    expect(
      overlaps,
      `standing at (${x}, ${z}) the VLM sign ${JSON.stringify(sign)} overlaps ${overlaps.join(', ')}`,
    ).toEqual([]);
  }
});

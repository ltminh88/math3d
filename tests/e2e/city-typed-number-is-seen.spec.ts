// City, windows round: the child types the number of windows on the pad. The pad has no display of
// its own there, so the number must stand in the sum, and nothing may lie on the sum: on a phone
// held sideways the count of lit floors used to cover it.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitForStoreBoot } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'one touch project is enough');
});

const FRAMES = [
  { width: 360, height: 640 },
  { width: 412, height: 839 },
  { width: 667, height: 375 },
  { width: 740, height: 360 },
  { width: 844, height: 390 },
] as const;

/** Plays the delivery rounds in front of the first windows round. */
async function enterWindowsRound(page: Page): Promise<string> {
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').tap();
  await page.evaluate(() =>
    window.__game?.seedProgress({ bridgeComplete: true, completedLevels: ['field', 'forest'] }),
  );
  await page.evaluate(() => window.__game?.teleportToGate('city'));
  await page.locator('#interact').tap();
  await expect(page.locator('.city-panel')).toBeVisible();
  for (let round = 0; round < 5; round++) {
    const state = await page.evaluate(() => window.__city?.state());
    if (!state) throw new Error('no running city round');
    if (state.kind === 'windows') return `${state.table} × ${state.other}`;
    await page.locator(`.city-choices [data-value="${state.product}"]`).tap();
    await page.locator('.city-next').tap();
    await expect(page.locator(`.city-panel[data-round="${round + 1}"]`)).toBeVisible();
  }
  throw new Error('no windows round in this stage');
}

/** What lies on top at the first and the last character of the sum, and how many lines it takes. */
const lookAtSum = (page: Page) =>
  page.evaluate(() => {
    const sum = document.querySelector('.city-equation');
    const text = sum?.firstChild;
    if (!sum || !text) return null;
    const range = document.createRange();
    const seen = [0, (text.textContent?.length ?? 1) - 1].map((at) => {
      range.setStart(text, at);
      range.setEnd(text, at + 1);
      const box = range.getBoundingClientRect();
      const top = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
      return top?.className ?? 'outside the screen';
    });
    range.selectNodeContents(text);
    return { seen, lines: new Set([...range.getClientRects()].map((r) => Math.round(r.y))).size };
  });

test('a typed number stands in the sum, in the open', async ({ page }) => {
  const sum = await enterWindowsRound(page);
  const pad = page.locator('.city-panel .kit-pad');
  const uncovered = { seen: ['equation city-equation', 'equation city-equation'], lines: 1 };
  for (const frame of FRAMES) {
    await page.setViewportSize(frame);
    const at = `${frame.width}x${frame.height}`;
    await expect(page.locator('.city-equation'), at).toHaveText(`${sum} = ?`);
    await expect.poll(() => lookAtSum(page), { message: at }).toEqual(uncovered);
    await pad.getByRole('button', { name: '1', exact: true }).tap();
    await pad.getByRole('button', { name: '8', exact: true }).tap();
    await expect(page.locator('.city-equation'), at).toHaveText(`${sum} = 18`);
    await expect.poll(() => lookAtSum(page), { message: at }).toEqual(uncovered);
    await pad.getByRole('button', { name: 'Xóa' }).tap();
    await pad.getByRole('button', { name: 'Xóa' }).tap();
  }
});

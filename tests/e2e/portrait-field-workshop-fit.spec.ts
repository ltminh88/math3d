// Short portrait phones: after solving a field round the next-bed button, and in
// the workshop the hint button and the first pad key, must sit inside the frame
// with nothing over their centre, so a child never has to scroll to reach them.
// Regular portrait and desktop frames keep their panel layout.
import { type Locator, type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitForStoreBoot } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });

const PORTRAIT = [
  { width: 375, height: 667 },
  { width: 360, height: 740 },
  { width: 390, height: 664 },
];
const DONE = ['field', 'forest', 'city', 'tower', 'garden', 'valley'];

async function press(target: Locator, tap: boolean): Promise<void> {
  if (tap) await target.tap();
  else await target.click();
}

async function expectReachable(
  page: Page,
  target: Locator,
  label: string,
  width: number,
  height: number,
): Promise<void> {
  const box = await target.boundingBox();
  if (!box) throw new Error(`${label}: box missing`);
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  const cover = await page.evaluate(
    ([x, y]) => {
      const top = document.elementFromPoint(x as number, y as number);
      return top ? `${top.tagName}.${top.className}` : 'none';
    },
    [cx, cy],
  );
  expect(box.height, `${label} height`).toBeGreaterThanOrEqual(44);
  expect(cx, `${label} centre x`).toBeGreaterThanOrEqual(0);
  expect(cx, `${label} centre x`).toBeLessThanOrEqual(width);
  expect(cy, `${label} centre y`).toBeGreaterThanOrEqual(0);
  expect(cy, `${label} centre y`).toBeLessThanOrEqual(height);
  expect(box.y + box.height, `${label} bottom`).toBeLessThanOrEqual(height);
  const own = await target.evaluate((el) => `${el.tagName}.${el.className}`);
  expect(cover, `${label} covered by`).toBe(own);
}

async function enter(page: Page, gate: string, done: string[] = []): Promise<void> {
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').click();
  await page.evaluate(
    (levels) => window.__game?.seedProgress({ bridgeComplete: true, completedLevels: levels }),
    done,
  );
  if (gate === 'workshop') {
    await page.evaluate(() =>
      window.__game?.seedFactStats({
        'sk:meas-len-ladder': { box: 1, attempts: 1, correct: 0 },
        'sk:meas-len-choose-unit': { box: 5, attempts: 5, correct: 5 },
        'sk:meas-len-convert': { box: 5, attempts: 5, correct: 5 },
        'sk:meas-ruler-read': { box: 5, attempts: 5, correct: 5 },
        'sk:meas-mm-convert': { box: 5, attempts: 5, correct: 5 },
      }),
    );
  }
  await page.evaluate((g) => window.__game?.teleportToGate(g), gate);
  await page.locator('#interact').click();
  await page.waitForTimeout(500);
}

test('field next-bed button stays in frame on short portrait phones', async ({ page }, info) => {
  const tap = !!info.project.use.hasTouch;
  for (const { width, height } of PORTRAIT) {
    await page.setViewportSize({ width, height });
    await enter(page, 'field');
    await page.waitForFunction(() => window.__field?.state().phase === 'planting');
    for (let guard = 0; guard < 14; guard++) {
      const rows = await page.evaluate(() => window.__field?.openRows() ?? []);
      if (rows.length === 0) break;
      const p = await page.evaluate((id) => window.__field?.point(id), rows[0] as string);
      if (!p) throw new Error('cell point missing');
      if (tap) await page.touchscreen.tap(p.x, p.y);
      else await page.mouse.click(p.x, p.y);
      await page.waitForTimeout(150);
    }
    await page.waitForFunction(() => window.__field?.state().phase === 'answer', null, {
      timeout: 20_000,
    });
    const answer = await page.evaluate(() => window.__field?.state().answer);
    const pad = page.locator('.field-pad');
    for (const digit of String(answer)) {
      await press(pad.getByRole('button', { name: digit, exact: true }), tap);
    }
    await press(pad.getByRole('button', { name: 'Xong' }), tap);
    await page.waitForFunction(() => window.__field?.state().phase === 'solved');
    await page.waitForTimeout(400);
    const panel = await page.locator('.field-panel').evaluate((el) => ({
      scroll: el.scrollHeight - el.clientHeight,
      top: el.getBoundingClientRect().top,
      speechBottom: document.querySelector('.field-speech')?.getBoundingClientRect().bottom ?? -1,
    }));
    expect(panel.scroll, 'field panel scroll').toBeLessThanOrEqual(1);
    await expectReachable(page, page.locator('.field-next'), 'field-next', width, height);
  }
});

test('workshop hint and first pad key stay in frame on short portrait phones', async ({
  page,
}, info) => {
  const tap = !!info.project.use.hasTouch;
  for (const { width, height } of PORTRAIT) {
    await page.setViewportSize({ width, height });
    await page.addInitScript(() => {
      let a = 8 >>> 0;
      Math.random = () => {
        a = (a + 0x6d2b79f5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    });
    await enter(page, 'workshop', DONE);
    await expect(page.locator('.workshop-panel')).toBeVisible();
    // The first step can be a unit choice; answer steps until the number pad shows.
    for (let guard = 0; guard < 8; guard++) {
      if ((await page.locator('.workshop-panel .kit-pad__key').count()) > 0) break;
      const s = await page.evaluate(() => window.__workshop?.state());
      if (!s || s.station === 'fence') break;
      if (s.roundComplete) {
        await press(page.locator('.workshop-next'), tap);
      } else {
        const step = s.steps[s.stepIndex];
        const row = page.locator('.workshop-panel .kit-step').last();
        if (step?.kind === 'choice') {
          await press(row.locator('.kit-choices button').nth(step.index), tap);
        } else if (step?.kind === 'verdict') {
          await press(row.locator(`[data-verdict="${step.answer}"]`), tap);
        } else break;
      }
      await page.waitForTimeout(350);
    }
    await expect(page.locator('.workshop-panel .kit-pad__key').first()).toBeVisible({
      timeout: 10_000,
    });
    await expectReachable(
      page,
      page.locator('.workshop-panel').getByRole('button', { name: /Gợi ý/ }),
      'workshop-hint',
      width,
      height,
    );
    const hintBox = await page
      .locator('.workshop-panel')
      .getByRole('button', { name: /Gợi ý/ })
      .boundingBox();
    expect(hintBox?.height, 'workshop hint emoji height').toBeGreaterThanOrEqual(45);
    await expectReachable(
      page,
      page.locator('.workshop-panel .kit-pad__key', { hasText: /^1$/ }),
      'workshop-key-1',
      width,
      height,
    );
  }
});

test('regular portrait and desktop keep the field panel layout', async ({ page }) => {
  await page.setViewportSize({ width: 412, height: 839 });
  await enter(page, 'field');
  const portrait = await page.locator('.field-panel').boundingBox();
  if (!portrait) throw new Error('panel box missing');
  expect(Math.round(portrait.x)).toBe(12);
  expect(Math.round(portrait.width)).toBe(388);
  expect(Math.round(839 - portrait.y - portrait.height)).toBe(12);

  await page.setViewportSize({ width: 1280, height: 720 });
  await enter(page, 'field');
  const desktop = await page.locator('.field-panel').boundingBox();
  if (!desktop) throw new Error('panel box missing');
  expect(Math.round(desktop.width)).toBe(360);
  expect(Math.round(1280 - desktop.x - desktop.width)).toBe(16);
  expect(Math.round(desktop.y)).toBe(16);
});

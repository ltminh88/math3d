// Island order-words on short phone landscape: the check button and, after
// answering, every placed word stay inside the frame, uncovered by the run
// title, without scrolling the item area.
import { type Page, test } from '@playwright/test';
import {
  answerRight,
  islandAnswer,
  nextRound,
  startPlaying,
  tapOrClick,
} from './island-run-play-helpers';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });

type Box = { x: number; y: number; width: number; height: number };
type Measured = {
  box: Box;
  hit: boolean;
  hitClass: string;
  fontSize: number;
  text: string;
};

async function measure(page: Page, selector: string): Promise<Measured[]> {
  return page.evaluate((sel) => {
    return [...document.querySelectorAll(sel)].map((el) => {
      const r = el.getBoundingClientRect();
      const cx = r.x + r.width / 2;
      const cy = r.y + r.height / 2;
      const hitEl = document.elementFromPoint(cx, cy);
      return {
        box: { x: r.x, y: r.y, width: r.width, height: r.height },
        hit: hitEl === el || el.contains(hitEl),
        hitClass: hitEl ? `${hitEl.tagName}.${hitEl.className}` : 'none',
        fontSize: Number.parseFloat(getComputedStyle(el).fontSize),
        text: el.textContent?.trim() ?? '',
      };
    });
  }, selector);
}

function expectInFrame(items: Measured[], width: number, height: number, label: string) {
  expect(items.length, `${label}: present`).toBeGreaterThan(0);
  for (const item of items) {
    const where = `${label} "${item.text}" at ${JSON.stringify(item.box)}`;
    expect(item.box.x, where).toBeGreaterThanOrEqual(0);
    expect(item.box.y, where).toBeGreaterThanOrEqual(0);
    expect(item.box.x + item.box.width, where).toBeLessThanOrEqual(width + 1);
    expect(item.box.y + item.box.height, where).toBeLessThanOrEqual(height + 1);
    expect(item.box.height, where).toBeGreaterThanOrEqual(44);
    expect(item.fontSize, where).toBeGreaterThanOrEqual(13);
    expect(item.hit, `${where}: centre uncovered`).toBe(true);
  }
}

async function boot(page: Page, width: number, height: number): Promise<void> {
  await page.setViewportSize({ width, height });
  await startPlaying(page);
  // Enter the real level first so its stylesheet and layer exist, then put
  // the fixed-seed run in that layer with the panel's asking classes: the
  // frame a child sees, with deterministic rounds.
  expect(await page.evaluate(() => window.__game?.enterLevel('island'))).toBe('entered');
  await expect(page.locator('.island-panel')).toBeVisible();
  await page.evaluate(() => window.__game?.island.start(1, 1));
  await page.evaluate(() => {
    const layer = document.querySelector('.level-layer');
    const el = document.getElementById('english-test-run');
    if (!layer || !el) throw new Error('level layer or test run missing');
    for (const panel of layer.querySelectorAll('.island-panel')) {
      if (panel !== el) panel.remove();
    }
    el.className = 'island-panel glass english-panel--asking';
    el.style.cssText = 'z-index: 10000';
    layer.appendChild(el);
  });
  await expect(page.locator('.english-run')).toBeVisible();
  await expect.poll(() => islandAnswer(page)).not.toBeNull();
}

async function findOrderWords(page: Page, tap: boolean): Promise<readonly string[]> {
  for (let round = 1; round <= 8; round += 1) {
    const expected = await islandAnswer(page);
    if (!expected) throw new Error('no current answer');
    if (expected.kind === 'order-words') return expected.words;
    await answerRight(page, tap);
    await nextRound(page, tap, round + 1);
  }
  throw new Error('no order-words round in 8 rounds');
}

for (const frame of [
  { width: 740, height: 360 },
  { width: 844, height: 390 },
]) {
  test(`order-words check and placed words fit ${frame.width}x${frame.height}`, async ({
    page,
  }, info) => {
    const tap = info.project.use.hasTouch === true;
    await boot(page, frame.width, frame.height);
    const words = await findOrderWords(page, tap);
    await expect(page.locator('.english-widget[data-kind="order-words"]')).toBeVisible();

    // Asking: the check button is already in frame, uncovered.
    expectInFrame(await measure(page, '.english-check'), frame.width, frame.height, 'check');
    // Place every word, then the check button must be tappable as-is:
    // centre in frame, uncovered, tapped by coordinates (no scrolling).
    for (const word of words) {
      await tapOrClick(page.getByRole('button', { name: word, exact: true }), tap);
    }
    const check = await measure(page, '.english-check');
    expectInFrame(check, frame.width, frame.height, 'check');
    const box = check[0]?.box as Box;
    if (tap) await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
    else await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await expect(page.locator('.english-next')).toBeVisible();

    // Answered: every placed word stays in frame, clear of the title.
    const slots = await measure(page, '.english-slot');
    const title = await measure(page, '.english-run__title');
    expectInFrame(slots, frame.width, frame.height, 'slot');
    const titleBox = title[0]?.box as Box;
    for (const slot of slots) {
      const overlapY =
        slot.box.y < titleBox.y + titleBox.height && slot.box.y + slot.box.height > titleBox.y;
      const overlapX =
        slot.box.x < titleBox.x + titleBox.width && slot.box.x + slot.box.width > titleBox.x;
      expect(overlapX && overlapY, `slot "${slot.text}" under title`).toBe(false);
    }
  });
}

for (const frame of [
  {
    width: 412,
    height: 839,
    panel: { x: 12, y: 252, width: 388, height: 575 },
    check: { x: 167, y: 601, width: 78, height: 48 },
  },
  {
    width: 1280,
    height: 720,
    panel: { x: 544, y: 76, width: 720, height: 628 },
    check: { x: 865, y: 451, width: 78, height: 48 },
  },
]) {
  test(`order-words layout unchanged at ${frame.width}x${frame.height}`, async ({ page }, info) => {
    const tap = info.project.use.hasTouch === true;
    await boot(page, frame.width, frame.height);
    await findOrderWords(page, tap);
    const panel = (await measure(page, '.island-panel'))[0]?.box as Box;
    const check = (await measure(page, '.english-check'))[0]?.box as Box;
    for (const [label, box, want] of [
      ['panel', panel, frame.panel],
      ['check', check, frame.check],
    ] as const) {
      expect(Math.abs(box.x - want.x), `${label} x`).toBeLessThanOrEqual(1);
      expect(Math.abs(box.y - want.y), `${label} y`).toBeLessThanOrEqual(1);
      expect(Math.abs(box.width - want.width), `${label} width`).toBeLessThanOrEqual(1);
      expect(Math.abs(box.height - want.height), `${label} height`).toBeLessThanOrEqual(1);
    }
  });
}

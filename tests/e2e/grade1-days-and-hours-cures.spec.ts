// The full-hours clock and the row of days after their cures: buttons a finger can aim at in a
// split tablet window, a face that stays at the right hour once settled, "Xong" before a tap
// that is no wrong answer, a face large enough in the practice box on a short phone, and a row
// of days drawn as one strip.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitDialogSettled } from './legacy-live-save-fixtures';
import { giveTheDeviceAVoice } from './spoken-questions';
import { GRADE1_NAME, openAs } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-landscape', 'sets its own window sizes');
});

const HOURS = 'g1-hours-on-the-clock';
const DAYS = 'g1-days-of-the-week';

async function openStage(page: Page): Promise<void> {
  await page.addInitScript(() => {
    Object.assign(globalThis, { __MATH1_READY__: true });
    localStorage.setItem('math3d.settings', JSON.stringify({ lang: 'vi' }));
  });
  await giveTheDeviceAVoice(page);
  await openAs(page, GRADE1_NAME);
  await expect(page.locator('#english-home')).toBeVisible();
  expect(await page.evaluate(() => window.__game?.enterHomeLevel('math1', 1))).toBe('entered');
  await expect(page.locator('.math1-panel .kit-step')).toBeVisible();
}

/** A tap on the number `hour` of the clock face inside `host`. */
async function tapHour(page: Page, host: string, hour: number): Promise<void> {
  const face = page.locator(`${host} .kit-clock-setter__face`);
  const box = await face.boundingBox();
  if (!box) throw new Error('no clock face');
  await face.click({
    position: {
      x: box.width * (0.5 + 0.38 * Math.sin((hour * Math.PI) / 6)),
      y: box.height * (0.5 - 0.38 * Math.cos((hour * Math.PI) / 6)),
    },
  });
}

test('the clock buttons stay 56 px in a split tablet window', async ({ page }) => {
  await openStage(page);
  for (const [width, height] of [
    [678, 1024],
    [694, 768],
    [597, 834],
    [507, 694],
  ] as const) {
    await page.setViewportSize({ width, height });
    await page.evaluate((skill) => window.__levelSweep?.present(skill, 43, 1), HOURS);
    const buttons = page.locator('.math1-panel .kit-clock-setter button');
    await expect(buttons).toHaveCount(3);
    for (const button of await buttons.all()) {
      const box = await button.boundingBox();
      expect(box?.height, `${width}x${height}`).toBeGreaterThanOrEqual(56);
    }
    const face = await page.locator('.math1-panel .kit-clock-setter__face').boundingBox();
    expect(face?.width, `${width}x${height}`).toBeGreaterThanOrEqual(200);
  }
});

test('the settled face stays at the hour, and an early "Xong" is no wrong answer', async ({
  page,
}) => {
  await openStage(page);
  await page.setViewportSize({ width: 834, height: 1194 });
  await page.evaluate((skill) => window.__levelSweep?.present(skill, 43, 1), HOURS);
  const panel = page.locator('.math1-panel');
  // The question asks for 11. "Xong" before a tap only asks for a tap on the number.
  await panel.locator('.kit-clock-setter__done').click();
  await expect(panel.locator('.kit-clock-setter__note')).toBeVisible();
  await expect(panel.locator('.kit-clock-setter__note')).toContainText('Chạm vào số');
  await expect(panel.locator('.feedback')).toBeEmpty();
  await tapHour(page, '.math1-panel', 11);
  await expect(panel.locator('.kit-clock-setter__note')).toBeHidden();
  await panel.locator('.kit-clock-setter__done').click();
  await expect(panel.locator('.kit-step--done')).toContainText(/11(:00| giờ)/);
  await expect(panel.locator('.kit-clock-setter__face')).toBeVisible();
  await expect(panel.locator('.kit-clock-setter__done')).toHaveCount(0);
  await expect(panel.locator('.kit-clock-setter__hand--hour')).toHaveAttribute(
    'style',
    /rotate\(330deg\)/,
  );
});

test('the row of days is one strip, Monday first', async ({ page }) => {
  await openStage(page);
  await page.setViewportSize({ width: 834, height: 1194 });
  await page.evaluate((skill) => window.__levelSweep?.present(skill, 2, 1), DAYS);
  const boxes = page.locator('.math1-panel .g1-day__box');
  await expect(boxes).toHaveCount(7);
  const labels = await page.locator('.math1-panel .g1-day__name').allTextContents();
  expect(labels).toEqual(['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN']);
  let right = 0;
  for (const box of await boxes.all()) {
    const rect = await box.boundingBox();
    if (!rect) throw new Error('no day box');
    // No gap between neighbours; the shared stroke may overlap a little.
    if (right > 0) {
      expect(rect.x - right).toBeLessThanOrEqual(0.5);
      expect(rect.x - right).toBeGreaterThanOrEqual(-3);
    }
    right = rect.x + rect.width;
  }
});

test('the practice-box clock is large on a short phone, "Xong" in sight', async ({ page }) => {
  await page.addInitScript(() => Object.assign(globalThis, { __MATH1_READY__: true }));
  await giveTheDeviceAVoice(page);
  await openAs(page, GRADE1_NAME);
  await expect(page.locator('#english-home')).toBeVisible();
  // One seeded question in the real practice dialog: set the clock to 11.
  await page.evaluate((skill) => window.__game?.openPracticeItem(skill, 43, 1), HOURS);
  await waitDialogSettled(page);
  for (const [width, height] of [
    [375, 553],
    [360, 640],
  ] as const) {
    await page.setViewportSize({ width, height });
    const content = page.locator('#dialog-content');
    const face = content.locator('.kit-clock-setter__face');
    await expect(face, `${width}x${height}`).toBeVisible();
    const faceBox = await face.boundingBox();
    expect(faceBox?.width, `${width}x${height}`).toBeGreaterThanOrEqual(190);
    const done = content.locator('.kit-clock-setter__done');
    const doneBox = await done.boundingBox();
    expect(doneBox, `${width}x${height}`).not.toBeNull();
    expect((doneBox?.y ?? 0) + (doneBox?.height ?? 0), `${width}x${height}`).toBeLessThanOrEqual(
      height,
    );
    const scroll = await content.evaluate((el) => el.scrollHeight - el.clientHeight);
    expect(scroll, `${width}x${height}`).toBeLessThanOrEqual(1);
  }
  // And in the box, too, the settled face stays beside the tick.
  const content = page.locator('#dialog-content');
  const story = await content.locator('.kit-step-card__story').innerText();
  const hour = Number(/(\d+)\s*giờ/.exec(story)?.[1]);
  expect(hour).toBeGreaterThanOrEqual(1);
  await tapHour(page, '#dialog-content', hour);
  await content.locator('.kit-clock-setter__done').click();
  await expect(content.locator('.kit-step--done')).toContainText(
    new RegExp(`(^|\\D)${hour}(:00| giờ)`),
  );
  await expect(content.locator('.kit-clock-setter__face')).toBeVisible();
  await expect(content.locator('.kit-clock-setter__done')).toHaveCount(0);
});

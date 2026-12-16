// QA p-6: on touch screens the top-bar buttons (38 px) and the quest toggle (26 px tall) take
// taps over at least 44 x 44 px, without changing how they look.
import { type Page, test } from '@playwright/test';
import { expect, waitDialogSettled, waitForStoreBoot } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });

/** The element a tap at (dx, dy) px outside the edge midpoints of `selector` reaches. */
const hitsAround = (page: Page, selector: string, reach: number) =>
  page.evaluate(
    ({ selector, reach }) => {
      const el = document.querySelector(selector) as HTMLElement;
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const padX = Math.max(0, (44 - r.width) / 2) - reach;
      const padY = Math.max(0, (44 - r.height) / 2) - reach;
      const points = [
        [cx, r.top - padY],
        [cx, r.bottom + padY - 1],
        [r.left - padX, cy],
        [r.right + padX - 1, cy],
      ];
      return points.map(
        ([x, y]) => document.elementFromPoint(x as number, y as number)?.closest(selector) === el,
      );
    },
    { selector, reach },
  );

test('top-bar buttons and the quest toggle have 44 px touch targets', async ({ page }) => {
  await page.goto('/');
  await waitForStoreBoot(page);
  test.skip(!(await page.evaluate(() => matchMedia('(pointer: coarse)').matches)), 'touch only');
  await page.locator('#play').click();
  await expect(page.locator('body')).toHaveClass(/playing/);
  for (const selector of ['#language', '#sound', '#settings', '#quest-toggle']) {
    expect(await hitsAround(page, selector, 0.5), selector).toEqual([true, true, true, true]);
  }
});

// Chapter-2 playthrough: the title screen's "Khám phá bảng cửu chương" / "Nhập mã lưu" text
// buttons are 30 px tall on phones, and every dialog's round close button is 34 px.
test('title text buttons and the dialog close button have 44 px touch targets', async ({
  page,
}) => {
  // Software rendering on CI makes boot take about 29-31 s, close to the default budget.
  test.setTimeout(90_000);
  await page.goto('/');
  await waitForStoreBoot(page);
  test.skip(!(await page.evaluate(() => matchMedia('(pointer: coarse)').matches)), 'touch only');
  // Stacked 10 px apart: their hit areas meet in the gap, so count the rows each one takes.
  for (const selector of ['#learn-welcome', '#import-save-code']) {
    const rows = await page.evaluate((s) => {
      const el = document.querySelector(s) as HTMLElement;
      const r = el.getBoundingClientRect();
      let n = 0;
      for (let y = Math.floor(r.top) - 30; y <= r.bottom + 30; y++) {
        if (document.elementFromPoint(r.left + r.width / 2, y)?.closest(s) === el) n++;
      }
      return n;
    }, selector);
    expect(rows, selector).toBeGreaterThanOrEqual(44);
  }
  await page.locator('#learn-welcome').tap();
  await waitDialogSettled(page);
  await expect(page.locator('#close-dialog')).toBeVisible();
  expect(await hitsAround(page, '#close-dialog', 0.5)).toEqual([true, true, true, true]);
});

/** Lines the text of `selector` (one text node) wraps onto. */
const textLines = (page: Page, selector: string) =>
  page.evaluate((s) => {
    const range = document.createRange();
    range.selectNodeContents(document.querySelector(s) as HTMLElement);
    return new Set([...range.getClientRects()].map((rect) => Math.round(rect.top))).size;
  }, selector);

// Chapter-2 playthrough on phones (m-5): the math3d logo button and the floating "Nói chuyện với
// VLM" label are 40 px tall, and the player card's "Nhà thám hiểm" wraps onto two lines (phones
// and tablet portrait) once the level badge sits beside it and the wallet holds 3-digit coins.
test('logo and VLM label have 44 px touch targets; the explorer name stays on one line', async ({
  page,
}) => {
  await page.goto('/');
  await waitForStoreBoot(page);
  test.skip(!(await page.evaluate(() => matchMedia('(pointer: coarse)').matches)), 'touch only');
  await page.locator('#play').click();
  await expect(page.locator('body')).toHaveClass(/playing/);
  // The label follows the camera, which glides after Play and passes the label under the quest
  // card; until the first projected frame it sits at the top-left corner. Stand just north of
  // VLM so the settled label sits mid-screen (label top ~371 px on mobile-pixel, well below the
  // daily-practice button; from (-3, 6) it settles under that button and the quest card), then
  // wait for it to be placed below the top bar and stop moving.
  await page.waitForFunction(() => '__game' in window);
  await page.evaluate(() => {
    window.__game?.teleport(-3, -1);
    window.__game?.settleCamera();
  });
  await expect(page.locator('#milo-label')).toBeVisible();
  // "Still" is counted in rendered frames, not wall time: the world clamps each frame's dt, so on
  // a slow CI renderer the glide stretches over many seconds and a 500 ms wait can pass with no
  // new frame painted (the label was then measured mid-glide, under the daily-practice button).
  // The camera glide is counted in frames (the world clamps dt to 50 ms), about 60 of them: a
  // CI renderer at 0.5 fps needs over two minutes, longer than any sane wait. settleCamera()
  // ends the glide at once; the frame check then only waits for the label to be projected there.
  test.setTimeout(90_000);
  const labelSettled = () =>
    page.evaluate(
      () =>
        new Promise<boolean>((resolve) => {
          const label = document.querySelector('#milo-label') as HTMLElement;
          const start = label.getBoundingClientRect();
          let frames = 0;
          const tick = () => {
            const r = label.getBoundingClientRect();
            const moved = Math.max(Math.abs(r.left - start.left), Math.abs(r.top - start.top));
            if (start.top <= 100 || moved >= 2) return resolve(false);
            if (++frames >= 10) return resolve(true);
            requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        }),
    );
  await expect.poll(labelSettled, { timeout: 75_000 }).toBe(true);
  // The widest card the playthrough saw: level 5, 3-digit T coins, 4-digit E coins.
  await page.evaluate(() => {
    (document.querySelector('#level') as HTMLElement).textContent = '5';
    (document.querySelector('#coins') as HTMLElement).textContent = '999';
    (document.querySelector('#ecoins') as HTMLElement).textContent = '9999';
  });
  expect(await textLines(page, '#player-name'), 'player card name').toBe(1);
  // On one line without running into the wallet. The wallet stacks its two coins
  // on narrow screens, so it stays narrow and the badge stays clear of it.
  const gap = await page.evaluate(
    () =>
      (document.querySelector('#wallet') as HTMLElement).getBoundingClientRect().left -
      (document.querySelector('.level-badge') as HTMLElement).getBoundingClientRect().right,
  );
  expect(gap, 'level badge clear of the wallet').toBeGreaterThanOrEqual(0);
  for (const selector of ['.brand', '#milo-label']) {
    expect(await hitsAround(page, selector, 0.5), selector).toEqual([true, true, true, true]);
  }
});

// Real-reward delivery: the parent-PIN keypad inside the shop panel takes taps on keys of at
// least 56 x 56 px, and every other control of the PIN screen is at least 44 px tall.
test('parent PIN keypad keys are 56 px and its other buttons 44 px', async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto('/');
  await waitForStoreBoot(page);
  test.skip(!(await page.evaluate(() => matchMedia('(pointer: coarse)').matches)), 'touch only');
  await page.locator('#play').tap();
  await expect(page.locator('body')).toHaveClass(/playing/);
  await page.locator('#open-shop').tap();
  await waitDialogSettled(page);
  await page.locator('#shop-tab-rewards').tap();
  await page.locator('[data-action="gift-history"]').tap();
  await page.locator('[data-action="pin-change"]').tap();
  await expect(page.locator('.pin-key')).toHaveCount(12);
  await waitDialogSettled(page);
  for (const key of await page.locator('.pin-key').all()) {
    await key.evaluate((el) => el.scrollIntoView({ block: 'nearest' }));
    const box = await key.boundingBox();
    expect(box?.width, 'key width').toBeGreaterThanOrEqual(56);
    expect(box?.height, 'key height').toBeGreaterThanOrEqual(56);
    const hit = await key.evaluate((el) => {
      const r = el.getBoundingClientRect();
      return document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) === el;
    });
    expect(hit, 'key takes a tap at its centre').toBe(true);
  }
  for (const button of await page.locator('.pin-side button').all()) {
    const box = await button.boundingBox();
    expect(box?.height, 'pin screen button height').toBeGreaterThanOrEqual(44);
  }
});

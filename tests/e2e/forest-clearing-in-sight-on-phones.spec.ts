// The forest's clearing on phones: the friends with their counts, the baskets and the fruit pile
// stand in the part of the screen that the cards leave free, held upright and sideways, so the
// child sees the fruit being shared out and can share it by hand.
import { type Page, test } from '@playwright/test';
import { startPlaying } from './island-run-play-helpers';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'the frames are set by the test itself');
});

interface Frame {
  width: number;
  height: number;
  /** Strips a notched screen reserves on the left and right (CSS px). */
  notch?: number;
}
const FRAMES: Frame[] = [
  { width: 360, height: 640 },
  { width: 375, height: 667 },
  { width: 390, height: 844 },
  { width: 667, height: 375 },
  { width: 844, height: 390, notch: 47 },
  // The next two are held sideways while Safari shows its bars.
  { width: 667, height: 331 },
  { width: 812, height: 325, notch: 50 },
];

/** `facts` are the only divisions the child knows, so every round asks one of them. */
async function openForest(
  page: Page,
  facts: string[] = [],
): Promise<(frame: Frame) => Promise<void>> {
  await startPlaying(page);
  await page.evaluate(async (keys) => {
    window.__game?.seedProgress({ bridgeComplete: true, completedLevels: ['field'] });
    const known = keys.map((key) => [key, { box: 1, attempts: 1, correct: 1 }]);
    if (known.length > 0) await window.__game?.seedFactStats(Object.fromEntries(known));
    window.__game?.enterLevel('forest' as never);
  }, facts);
  await expect(page.locator('.forest-panel')).toBeVisible();
  const cdp = await page.context().newCDPSession(page);
  return async ({ width, height, notch = 0 }) => {
    await cdp.send('Emulation.setSafeAreaInsetsOverride', {
      insets: { left: notch, right: notch, bottom: notch ? 21 : 0 },
    });
    await page.setViewportSize({ width, height });
    // The canvas takes its new size in one frame, the clearing its new place in the next.
    await page.evaluate(
      () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
    );
  };
}

/** Everything of the clearing that is off the screen or behind a card, and counts on each other. */
const hiddenParts = (page: Page): Promise<string[]> =>
  page.evaluate(() => {
    const cards = ['.level-leave', '.level-zoom', '.forest-guide', '.forest-progress']
      .concat('.forest-panel')
      .map((name) => ({ name, box: document.querySelector(name)?.getBoundingClientRect() }));
    const chips = [...document.querySelectorAll('.forest-chip')];
    const parts = chips.map((chip, i) => ({
      name: `count ${i + 1}`,
      box: chip.getBoundingClientRect(),
    }));
    const faults: string[] = chips.length ? [] : ['no counts'];
    for (const id of ['pile', ...chips.map((_, i) => `group:${i}`)]) {
      const at = window.__forest?.point(id);
      if (at) parts.push({ name: id, box: new DOMRect(at.x - 5, at.y - 5, 10, 10) });
      else faults.push(`${id} not found`);
    }
    for (const { name, box } of parts) {
      if (box.left < 0 || box.top < 0 || box.right > innerWidth || box.bottom > innerHeight)
        faults.push(`${name} off the screen`);
      for (const card of cards)
        if (
          card.box?.height &&
          box.left < card.box.right &&
          card.box.left < box.right &&
          box.top < card.box.bottom &&
          card.box.top < box.bottom
        )
          faults.push(`${name} behind ${card.name}`);
    }
    const counts = parts.slice(0, chips.length);
    for (const [i, { name, box }] of counts.entries())
      for (const other of counts.slice(i + 1))
        if (
          box.left < other.box.right &&
          other.box.left < box.right &&
          box.top < other.box.bottom &&
          other.box.top < box.bottom
        )
          faults.push(`${name} on ${other.name}`);
    return faults;
  });

async function answer(page: Page): Promise<void> {
  const quotient = await page.locator('.forest-panel').evaluate((el) => {
    const { dividend, divisor } = (el as HTMLElement).dataset;
    return Number(dividend) / Number(divisor);
  });
  const pad = page.locator('.forest-panel .kit-pad');
  for (const digit of String(quotient))
    await pad.getByRole('button', { name: digit, exact: true }).tap();
  await pad.getByRole('button', { name: 'Xong' }).tap();
  await expect(page.locator('.forest-next')).toBeVisible();
}

test('friends, counts, baskets and pile stand clear of the cards', async ({ page }) => {
  const hold = await openForest(page);
  const inSight = async (state: string) => {
    for (const frame of FRAMES) {
      await hold(frame);
      await expect
        .poll(() => hiddenParts(page), `${state}, ${frame.width}x${frame.height}`)
        .toEqual([]);
    }
  };
  for (const kind of ['share', 'pack']) {
    await expect(page.locator(`.forest-panel[data-kind="${kind}"]`)).toBeVisible();
    await inSight(`${kind}, asking`);
    // The second hint deals the fruit out in the clearing.
    await page.locator('.forest-hint-button').tap();
    await page.locator('.forest-hint-button').tap();
    await inSight(`${kind}, hint`);
    // Marked counts are wider: they carry a sign beside the number.
    await expect(page.locator('.forest-panel')).toHaveAttribute('data-pile', '0');
    await page.locator('.forest-check').tap();
    await expect(page.locator('.forest-chip[data-mark]').first()).toBeVisible();
    await inSight(`${kind}, checked`);
    await answer(page);
    await inSight(`${kind}, solved`);
    await page.locator('.forest-next').tap();
  }
});

/** Counts that lie on a basket or on the fruit pile. */
const countsOnThings = (page: Page): Promise<string[]> =>
  page.evaluate(() => {
    const boxes = [...document.querySelectorAll('.forest-chip')].map((chip) =>
      chip.getBoundingClientRect(),
    );
    const pile = document.querySelector<HTMLElement>('.forest-panel')?.dataset.pile;
    const things = boxes.map((_, i) => ({ name: `basket ${i + 1}`, id: `group:${i}` }));
    for (let i = 0; i < Number(pile); i++) things.push({ name: 'the pile', id: 'pile' });
    return things.flatMap(({ name, id }) => {
      const at = window.__forest?.point(id);
      return boxes.flatMap((box, i) =>
        at && box.left < at.x && at.x < box.right && box.top < at.y && at.y < box.bottom
          ? [`count ${i + 1} on ${name}`]
          : [],
      );
    });
  });

test('the counts of six to ten baskets cover neither each other nor the baskets', async ({
  page,
}) => {
  const hold = await openForest(page, ['div:20/2', 'div:18/2', 'div:16/2', 'div:18/3']);
  await answer(page);
  await page.locator('.forest-next').tap();
  const panel = page.locator('.forest-panel[data-kind="pack"]');
  await expect(panel).toBeVisible();
  const inSight = async (state: string) => {
    for (const frame of FRAMES) {
      await hold(frame);
      await expect
        .poll(
          async () => [...(await hiddenParts(page)), ...(await countsOnThings(page))],
          `${state}, ${frame.width}x${frame.height}`,
        )
        .toEqual([]);
    }
  };
  const fill = page.locator('.forest-deal');
  while ((await page.locator('.forest-chip').count()) < 6) await fill.tap();
  await inSight('the sixth basket is there');
  while (Number(await panel.getAttribute('data-pile')) > 0) await fill.tap();
  await page.locator('.forest-check').tap();
  await expect(page.locator('.forest-chip[data-mark]').first()).toBeVisible();
  await inSight('checked');
  await page.locator('.forest-hint-button').tap();
  await inSight('checked, hint');
});

test('the clearing moves out of the way of a panel that grows with a hint', async ({ page }) => {
  const hold = await openForest(page);
  // The lowest screens leave the least room; the two rounds share fruit out and pack baskets.
  for (const frame of FRAMES.filter(({ height }) => height < 340)) {
    await hold(frame);
    for (let hint = 1; hint <= 3; hint++) {
      await page.locator('.forest-hint-button').tap();
      await expect
        .poll(() => hiddenParts(page), `hint ${hint}, ${frame.width}x${frame.height}`)
        .toEqual([]);
    }
    await answer(page);
    await page.locator('.forest-next').tap();
  }
});

test('a fruit goes to a friend by hand on a phone held sideways', async ({ page }) => {
  const hold = await openForest(page);
  const panel = page.locator('.forest-panel');
  const tapAt = async (id: string) => {
    const at = await page.evaluate((what) => window.__forest?.point(what), id);
    if (!at) throw new Error(`${id} is not in the clearing`);
    await page.touchscreen.tap(at.x, at.y);
  };
  for (const [i, frame] of [
    { width: 667, height: 375 },
    { width: 812, height: 325, notch: 50 },
  ].entries()) {
    await hold(frame);
    await expect.poll(() => hiddenParts(page)).toEqual([]);
    const pile = Number(await panel.getAttribute('data-pile'));
    await tapAt(`fruit:${i}`);
    await tapAt(`group:${i}`);
    await expect(panel).toHaveAttribute('data-pile', String(pile - 1));
    await expect(page.locator('.forest-chip').nth(i)).toHaveText('1');
  }
});

test('the counts stay above the friends when the child zooms', async ({ page }) => {
  const hold = await openForest(page);
  await hold({ width: 390, height: 844 });
  await expect.poll(() => hiddenParts(page)).toEqual([]);
  /** How far the first count stands beside its friend's fruit (CSS px). */
  const beside = () =>
    page.evaluate(() => {
      const chip = document.querySelector('.forest-chip')?.getBoundingClientRect();
      const friend = window.__forest?.point('group:0');
      return chip && friend ? Math.abs(chip.x + chip.width / 2 - friend.x) : 999;
    });
  const start = await page.evaluate(() => window.__forest?.point('group:0')?.x ?? 0);
  await page.locator('.level-zoom button').first().tap();
  await expect
    .poll(() => page.evaluate(() => window.__forest?.point('group:0')?.x ?? 0))
    .toBeLessThan(start - 5);
  // The head stands a little farther away than the fruit, so not exactly above it.
  expect(await beside()).toBeLessThan(15);
});

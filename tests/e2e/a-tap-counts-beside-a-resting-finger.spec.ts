// A child holds the tablet with a thumb on the glass, or still steers with the stick, and taps with
// the other hand: a browser makes no click then, and every button was dead. Two real fingers here.
import { type CDPSession, type Locator, type Page, test } from '@playwright/test';
import { startPlaying } from './island-run-play-helpers';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-landscape', 'one screen with touch is enough');
});

interface Spot {
  x: number;
  y: number;
}

async function middleOf(target: Locator): Promise<Spot> {
  const box = await target.boundingBox();
  if (!box) throw new Error('nothing to tap');
  return { x: Math.round(box.x + box.width / 2), y: Math.round(box.y + box.height / 2) };
}

/** A thumb comes down at `thumb` and stays until `lift`; `tap` is the other hand. */
async function restThumb(page: Page, cdp: CDPSession, thumb: Spot) {
  const send = (type: 'touchStart' | 'touchEnd', touchPoints: (Spot & { id: number })[]) =>
    cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
  await send('touchStart', [{ ...thumb, id: 1 }]);
  await page.waitForTimeout(400);
  return {
    async tap(target: Locator | Spot): Promise<void> {
      const at = 'x' in target ? target : await middleOf(target);
      // Sent together: one after the other a busy machine makes a long hold of a tap.
      await Promise.all([
        send('touchStart', [
          { ...thumb, id: 1 },
          { ...at, id: 2 },
        ]),
        send('touchEnd', [{ ...at, id: 2 }]),
      ]);
    },
    lift: () => send('touchEnd', []),
  };
}

const OUTSIDE_THE_DIALOG = { x: 40, y: 600 };

test('an answer counts, and lifting the thumb answers nothing', async ({ page, context }) => {
  const cdp = await context.newCDPSession(page);
  await startPlaying(page);
  const item = await page.evaluate(() => window.__game?.openPracticeItem('num-order-1000', 1, 1));
  const step = item?.steps[0];
  if (step?.kind !== 'choice') throw new Error('a question with cards to choose from');
  const cards = page.locator('#dialog .kit-choices button');
  const thumb = await restThumb(page, cdp, OUTSIDE_THE_DIALOG);
  await thumb.tap(cards.filter({ hasNotText: step.label }).first());
  await expect(cards.and(page.locator('.wrong'))).toHaveCount(1);
  await thumb.tap(cards.getByText(step.label, { exact: true }));
  await expect(page.locator('#dialog .kit-step__answer')).toHaveCount(1);
  await thumb.lift();
  await expect(page.locator('#dialog'), 'the thumb lay outside the box').toHaveAttribute(
    'open',
    '',
  );
});

test('each digit typed beside a thumb on the scene is written once', async ({ page, context }) => {
  const cdp = await context.newCDPSession(page);
  await startPlaying(page);
  await page.evaluate(() =>
    window.__game?.seedProgress({
      bridgeComplete: true,
      completedLevels: ['field', 'forest', 'city', 'tower', 'garden'],
    }),
  );
  await expect.poll(() => page.evaluate(() => window.__game?.enterLevel('garden'))).toBe('entered');
  await expect.poll(() => page.evaluate(() => window.__levelSweep?.level)).toBe('garden');
  await page.evaluate(() => window.__levelSweep?.present('unknown-add-sub', 2, 2));
  const pad = page.locator('.garden-panel .kit-pad');
  await expect(pad).toBeVisible();
  const thumb = await restThumb(page, cdp, { x: 600, y: 300 });
  for (const digit of '36') await thumb.tap(pad.getByRole('button', { name: digit, exact: true }));
  await expect(pad.locator('.kit-pad__display')).toHaveText('36');
  await thumb.tap(pad.locator('.kit-pad__key--ok'));
  await expect(page.locator('.garden-panel .kit-step__answer')).toHaveText(/36/);
  await thumb.lift();
});

test('a gate opens to the other hand while a thumb is on the stick', async ({ page, context }) => {
  const cdp = await context.newCDPSession(page);
  await startPlaying(page);
  await page.evaluate(() => window.__game?.seedProgress({ bridgeComplete: true }));
  await page.evaluate(() => window.__game?.teleportToGate('field'));
  await expect(page.locator('#interact')).toContainText('Vào Cổng Cánh Đồng');
  const thumb = await restThumb(page, cdp, await middleOf(page.locator('#joystick')));
  await thumb.tap(page.locator('#interact'));
  await expect(page.locator('.field-panel')).toBeVisible({ timeout: 30_000 });
  await thumb.lift();
});

test('the scene of a level hears a finger while a thumb is on the panel', async ({
  page,
  context,
}) => {
  const cdp = await context.newCDPSession(page);
  await startPlaying(page);
  await page.evaluate(() =>
    window.__game?.seedProgress({ bridgeComplete: true, completedLevels: ['field', 'forest'] }),
  );
  await expect.poll(() => page.evaluate(() => window.__game?.enterLevel('city'))).toBe('entered');
  await expect(page.locator('.level-layer')).toHaveAttribute('data-draw-calls', /\d+/);
  const round = await page.evaluate(() => window.__city?.state());
  if (round?.kind !== 'deliver') throw new Error('the first round delivers a parcel');
  const right = round.houses.indexOf(round.product);
  const at = async (id: string): Promise<Spot> => {
    const point = await page.evaluate((target) => window.__city?.point(target), id);
    if (!point) throw new Error(`${id} is not on the screen`);
    return point;
  };
  const words = page.locator('.city-panel h2, .city-panel p').first();
  const thumb = await restThumb(page, cdp, await middleOf(words));
  await thumb.tap(await at('parcel:0'));
  await thumb.tap(await at(`house:${right}`));
  await expect.poll(() => page.evaluate(() => window.__city?.state().roundComplete)).toBe(true);
  await thumb.lift();
});

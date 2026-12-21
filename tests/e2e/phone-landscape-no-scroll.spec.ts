// Phone landscape (740×360 and Pixel 7 rotated, 915×412), tap only: the page body never
// scrolls and never rubber-bands, and only the intended inner areas scroll. A dialog's
// frame stays put (its close button never scrolls away) while its content scrolls; the
// island run fits its frame with no inner scroll, docked beside the leave/zoom buttons
// and the guide line instead of under them.
import { type Locator, type Page, test } from '@playwright/test';
import {
  answerRight,
  enterIsland,
  islandAnswer,
  nextRound,
  startPlaying,
} from './island-run-play-helpers';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN', hasTouch: true, isMobile: true });
test.describe.configure({ timeout: SLOW_TEST_MS });

type Box = { x: number; y: number; width: number; height: number };

const overlaps = (a: Box, b: Box): boolean =>
  a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

async function boxOf(locator: Locator): Promise<Box> {
  const box = await locator.boundingBox();
  if (!box) throw new Error('element has no box');
  return box;
}

/** The document cannot scroll, and the root never chains an overscroll (iOS bounce). */
async function expectPageLocked(page: Page, where: string): Promise<void> {
  const m = await page.evaluate(() => {
    const root = document.scrollingElement as HTMLElement;
    return {
      tall: root.scrollHeight - root.clientHeight,
      wide: root.scrollWidth - root.clientWidth,
      htmlOverscroll: getComputedStyle(document.documentElement).overscrollBehaviorY,
      bodyOverflow: getComputedStyle(document.body).overflowY,
    };
  });
  expect(m.tall, `${where}: page scrolls down`).toBeLessThanOrEqual(0);
  expect(m.wide, `${where}: page scrolls sideways`).toBeLessThanOrEqual(0);
  expect(m.htmlOverscroll, `${where}: root overscroll`).toBe('none');
  expect(m.bodyOverflow, `${where}: body overflow`).toBe('hidden');
}

const scrollGap = (locator: Locator) => locator.evaluate((el) => el.scrollHeight - el.clientHeight);

/** The dialog frame never scrolls; scrolled to its end, the close button is still on screen. */
async function expectDialogFrameFixed(page: Page, name: string): Promise<void> {
  const dialog = page.locator('#dialog');
  await expect(dialog).toHaveAttribute('open', '');
  await page.waitForTimeout(400);
  expect(await scrollGap(dialog), `${name}: dialog frame scrolls`).toBeLessThanOrEqual(1);
  await page.locator('#dialog-content').evaluate((el) => {
    el.scrollTop = el.scrollHeight;
  });
  const viewport = page.viewportSize() as { width: number; height: number };
  const close = await boxOf(page.locator('#close-dialog'));
  expect(close.y, `${name}: close button scrolled off`).toBeGreaterThanOrEqual(0);
  expect(close.y + close.height).toBeLessThanOrEqual(viewport.height);
  const frame = await boxOf(dialog);
  expect(frame.y + frame.height, `${name}: dialog past the bottom`).toBeLessThanOrEqual(
    viewport.height,
  );
  await expectPageLocked(page, name);
  await page.locator('#close-dialog').tap();
  await expect(dialog).not.toHaveAttribute('open', '');
}

for (const viewport of [
  { width: 740, height: 360 },
  { width: 915, height: 412 },
]) {
  test.describe(`${viewport.width}x${viewport.height}`, () => {
    test.use({ viewport });

    test('world dialogs: the frame stays, only the content scrolls', async ({ page }) => {
      await startPlaying(page);
      await expectPageLocked(page, 'world');
      await page.locator('#quest-toggle').tap();
      const openers: [string, string][] = [
        ['sticker book', '#sticker-book-button'],
        ['lesson picker', '#open-lesson'],
        ['shop', '#open-shop'],
        ['help', '#help'],
      ];
      for (const [name, opener] of openers) {
        await page.locator(opener).tap();
        await expectDialogFrameFixed(page, name);
      }
    });

    test('shop PIN keypad: keys of 56 px, the page never scrolls', async ({ page }) => {
      await startPlaying(page);
      await page.locator('#open-shop').tap();
      await page.locator('#shop-tab-rewards').tap();
      await page.locator('[data-action="gift-history"]').tap();
      await page.locator('[data-action="pin-change"]').tap();
      await expect(page.locator('.pin-key')).toHaveCount(12);
      for (const key of await page.locator('.pin-key').all()) {
        await key.scrollIntoViewIfNeeded();
        const box = await boxOf(key);
        expect(box.width, 'key width').toBeGreaterThanOrEqual(56);
        expect(box.height, 'key height').toBeGreaterThanOrEqual(56);
      }
      await page.locator('.pin-key[data-digit="0"]').tap();
      await expect(page.locator('.pin-dot.filled')).toHaveCount(1);
      await expectDialogFrameFixed(page, 'shop PIN keypad');
    });

    test('island run: every round fits, clear of the guide and the top buttons', async ({
      page,
    }) => {
      await startPlaying(page);
      await enterIsland(page, true);
      const panel = page.locator('.island-panel');
      const seen = new Set<string>();
      for (let round = 1; round <= 8; round += 1) {
        const expected = await islandAnswer(page);
        seen.add(expected?.kind ?? '');
        for (const phase of ['asking', 'answered']) {
          const where = `round ${round} ${expected?.kind} ${phase}`;
          expect(await scrollGap(panel), `${where}: panel scrolls`).toBeLessThanOrEqual(1);
          expect(await scrollGap(page.locator('.english-run')), `${where}: run scrolls`).toBe(0);
          const frame = await boxOf(panel);
          for (const other of ['.island-guide', '.level-leave', '.level-zoom']) {
            const box = await boxOf(page.locator(other));
            expect(overlaps(frame, box), `${where}: panel overlaps ${other}`).toBe(false);
          }
          await expectPageLocked(page, where);
          if (phase === 'asking') await answerRight(page, true);
        }
        if (round < 8) await nextRound(page, true, round + 1);
      }
      expect(seen.has('match-pairs')).toBe(true);
    });
  });
}

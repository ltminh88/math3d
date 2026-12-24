// Shop, sticker book, settings, world map and the choice of the child on phones: words a child can
// read, buttons a finger hits, nothing under a notch, and tabs that stay in place from page to
// page. Long lists may scroll.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitDialogSettled } from './legacy-live-save-fixtures';
import { GRADE3_NAME, openAs } from './two-profiles-stand-in';

test.use({ contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'the frames are set by the test itself');
});

/** `side`: the strip a notch reserves on both sides. */
const FRAMES = [
  { width: 360, height: 640, side: 0 },
  { width: 375, height: 553, side: 0 },
  { width: 412, height: 915, side: 0 },
  { width: 667, height: 331, side: 0 },
  { width: 844, height: 340, side: 59 },
] as const;
type Frame = (typeof FRAMES)[number];

/** Words below 13 px, buttons a finger misses and parts outside the free screen, in `root`. */
const hardToUse = (page: Page, root: string, side: number) =>
  page.evaluate(
    ({ selector, inset }) => {
      const parts = [...document.querySelectorAll<HTMLElement>(`${selector}, ${selector} *`)];
      return parts
        .filter((el) => el.checkVisibility() && !el.closest('svg'))
        .flatMap((el) => {
          const name = el.textContent?.trim().slice(0, 30);
          const words = [...el.childNodes].some((n) => n.nodeType === 3 && n.nodeValue?.trim());
          const letters = Number.parseFloat(getComputedStyle(el).fontSize);
          const { left, right, width, height } = el.getBoundingClientRect();
          // A switch is as wide as a finger; its touch area is taller than what is drawn.
          const button = el.matches('button:not(.switch)');
          return [
            ...(words && letters < 13 ? [`${name}: ${letters} px`] : []),
            ...(button && Math.min(width, height) < 44
              ? [`${name}: ${Math.round(width)}x${Math.round(height)}`]
              : []),
            ...(width > 0 && (left < inset - 1 || right > innerWidth - inset + 1)
              ? [`${name}: from ${Math.round(left)} to ${Math.round(right)}`]
              : []),
          ];
        });
    },
    { selector: root, inset: side },
  );

/** Where the tabs of the sticker book stand in their dialog, whatever it is scrolled to (px). */
const tabsPlace = (page: Page) =>
  page.evaluate(() => {
    const top = (selector: string) => document.querySelector(selector)?.getBoundingClientRect().top;
    const scrolled = document.querySelector('#dialog-content')?.scrollTop ?? 0;
    return Math.round((top('.sticker-tabs') ?? 0) - (top('#dialog') ?? 0) + scrolled);
  });

for (const lang of ['vi', 'en'] as const)
  test(`phones, ${lang}: the screens around the questions are readable`, async ({ page }) => {
    const cdp = await page.context().newCDPSession(page);
    const onEachPhone = async (what: string, check: (frame: Frame) => Promise<void>) => {
      for (const frame of FRAMES)
        await test.step(`${what} ${frame.width}x${frame.height}`, async () => {
          const { width, height, side } = frame;
          await page.setViewportSize({ width, height });
          await cdp.send('Emulation.setSafeAreaInsetsOverride', {
            insets: { left: side, right: side, bottom: side ? 21 : 0 },
          });
          await check(frame);
        });
    };
    await page.addInitScript((l) => {
      localStorage.setItem('math3d.settings', JSON.stringify({ lang: l }));
    }, lang);
    await openAs(page, GRADE3_NAME);
    await page.locator('#play').tap();
    await expect(page.locator('body')).toHaveClass(/playing/);
    const closeDialog = () => page.locator('#dialog .dialog-close').tap();

    await page.locator('#open-shop').tap();
    await waitDialogSettled(page);
    await onEachPhone('shop', async ({ side }) => {
      expect(await hardToUse(page, '#dialog', side)).toEqual([]);
    });
    await closeDialog();

    await page.evaluate(() => window.__game?.openStickerBook());
    await waitDialogSettled(page);
    const tabs = page.locator('.sticker-tabs button');
    await onEachPhone('sticker book', async ({ width, side }) => {
      await tabs.first().tap();
      expect(await hardToUse(page, '#dialog', side)).toEqual([]);
      const columns = await page
        .locator('.sticker-grid')
        .evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').length);
      expect(columns, 'stickers in a row').toBeGreaterThanOrEqual(width < 500 ? 3 : 5);
      // The page for the parents holds no stickers. Its tabs stand where every page has them.
      const place = await tabsPlace(page);
      await tabs.last().tap();
      expect(await hardToUse(page, '#dialog', side)).toEqual([]);
      expect(await tabsPlace(page), 'the tabs jump').toBe(place);
    });
    await closeDialog();

    await page.evaluate(() => (document.querySelector('#open-map') as HTMLElement).click());
    await onEachPhone('world map', async ({ width, side }) => {
      const beside = '#world-map :is(.map-head, .map-panel, .map-close)';
      expect(await hardToUse(page, beside, side)).toEqual([]);
      // Two places stand side by side there, with their names alone.
      if (width > 700) return;
      const heights = await page
        .locator('.map-region')
        .evaluateAll((rows) => rows.map((row) => Math.round(row.getBoundingClientRect().height)));
      const [lowest, highest] = [Math.min(...heights), Math.max(...heights)];
      expect(highest - lowest, 'a name in two lines makes no row higher').toBeLessThanOrEqual(1);
    });
    await page.locator('#close-map').tap();

    await page.locator('#settings').tap();
    await waitDialogSettled(page);
    await onEachPhone('settings', async ({ side }) => {
      expect(await hardToUse(page, '#dialog', side)).toEqual([]);
    });
    await page.locator('#switch-player').tap();
    const last = page.locator('.profile-last');
    await expect(last).toBeVisible();
    await onEachPhone('the choice of the child', async ({ height, side }) => {
      expect(await hardToUse(page, '.profile-picker-panel', side)).toEqual([]);
      const panel = await page.locator('.profile-picker-panel').boundingBox();
      const badge = await last.boundingBox();
      const face = await page.locator('.profile-card.selected .profile-face').boundingBox();
      if (!panel || !badge || !face) throw new Error('the two children are not shown');
      expect(panel.y, 'the panel starts on the screen').toBeGreaterThanOrEqual(0);
      expect(panel.y + panel.height).toBeLessThanOrEqual(height - (side ? 21 : 0));
      const beside = badge.x >= face.x + face.width || badge.y + badge.height <= face.y;
      expect(beside, 'the badge leaves the face free').toBe(true);
    });
  });

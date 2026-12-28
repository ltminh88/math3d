// In a window 744-834 px wide the map's title card used to stand over Look Island and the
// market, and in a split iPad window over their names too: a child saw the card, not the
// places. There the card is one line — the name alone, no eyebrow, no guidance — and every
// one of the 13 places and the name pill under it stands clear of it, in both languages.
// A phone keeps the card it had.
import { type Page, test } from '@playwright/test';
import { allRegions } from '../../src/config/expansion-region-lookup';
import { computeWorldMapView, mapShowsLabels } from '../../src/map/map-view-transform';
import { startPlaying } from './island-run-play-helpers';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'sets its own frames');
});

const FRAMES = [
  [744, 1058],
  [744, 950],
  [748, 720],
  [748, 744],
  [782, 796],
  [795, 834],
  [810, 1080],
  [820, 1180],
  [834, 1194],
  [834, 1042],
  [834, 834],
] as const;

interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}
const overlaps = (a: Box, b: Box): boolean =>
  a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

/** The card's box, its visible lines, and the 13 place names as the panel writes them. */
async function cardAndNames(page: Page): Promise<{ card: Box; lines: string[]; names: string[] }> {
  return page.evaluate(() => {
    const head = document.querySelector('.map-head');
    if (!head) throw new Error('no map title card');
    const r = head.getBoundingClientRect();
    const lines = [...head.children]
      .filter((el) => getComputedStyle(el).display !== 'none')
      .map((el) => el.textContent?.trim() ?? '');
    const names = [...document.querySelectorAll('.map-region strong')].map(
      (el) => el.textContent?.trim() ?? '',
    );
    return { card: { x: r.x, y: r.y, width: r.width, height: r.height }, lines, names };
  });
}

/** Name pill widths as `drawNamePill` measures them: 800 14px Nunito, plus 18 px. */
async function pillWidths(page: Page, names: string[]): Promise<number[]> {
  return page.evaluate((texts) => {
    const ctx = document.createElement('canvas').getContext('2d');
    if (!ctx) throw new Error('no canvas');
    ctx.font = '800 14px Nunito, "Trebuchet MS", sans-serif';
    return texts.map((name) => ctx.measureText(name).width + 18);
  }, names);
}

for (const lang of ['vi', 'en'] as const)
  test(`the title card stands clear of all 13 places and names (${lang})`, async ({ page }) => {
    await page.addInitScript(
      (chosen) => localStorage.setItem('math3d.settings', JSON.stringify({ lang: chosen })),
      lang,
    );
    await startPlaying(page);
    await page.evaluate(() => window.__game?.seedProgress({ bridgeComplete: true }));
    const faults: string[] = [];
    // Open once, then resize: the card and the canvas follow the window, and this
    // machine is too slow to tap the map open and shut at every frame.
    await page.setViewportSize({ width: FRAMES[0][0], height: FRAMES[0][1] });
    await page.locator('#open-map').tap();
    await expect(page.locator('#world-map')).toBeVisible();
    for (const [width, height] of FRAMES) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(300);
      const seen = `${width}x${height}`;
      if (!mapShowsLabels(width, height)) faults.push(`${seen}: names are not drawn`);
      const { card, lines, names } = await cardAndNames(page);
      if (names.length !== 13 || names.some((name) => !name))
        faults.push(`${seen}: ${names.length} named places in the panel`);
      if (lines.length !== 1)
        faults.push(
          `${seen}: card has ${lines.length} lines (${lines.join(' / ')}), ` +
            `box ${Math.round(card.x)},${Math.round(card.y)} ${Math.round(card.width)}x${Math.round(card.height)}`,
        );
      const widths = await pillWidths(page, names);
      const view = computeWorldMapView(width, height);
      allRegions().forEach((region, i) => {
        const x = width / 2 + (region.center[0] - view.cx) * view.scale;
        const y = height / 2 + (region.center[1] - view.cz) * view.scale;
        // The 26 px icon sits 10 px over the centre; the name pill under it (map-name-pill).
        const icon: Box = { x: x - 13, y: y - 23, width: 26, height: 26 };
        // The pill stands at y + 8, but a Vietnamese accent reaches above it.
        const pill: Box = {
          x: x - (widths[i] ?? 0) / 2,
          y: y + 4,
          width: widths[i] ?? 0,
          height: 28,
        };
        if (overlaps(card, icon)) faults.push(`${seen}: the card covers ${region.id}`);
        if (overlaps(card, pill)) faults.push(`${seen}: the card covers the name of ${region.id}`);
      });
    }
    // A phone keeps its card: guidance hidden by the phone sheet, title at 19 px.
    await page.setViewportSize({ width: 412, height: 839 });
    await page.waitForTimeout(300);
    const phone = await page.evaluate(() => {
      const head = document.querySelector('.map-head');
      const title = head?.querySelector('h2');
      const guide = head?.querySelector('p');
      return {
        titlePx: title ? getComputedStyle(title).fontSize : '',
        guide: guide ? getComputedStyle(guide).display : '',
      };
    });
    expect(phone).toEqual({ titlePx: '19px', guide: 'none' });
    // A landscape phone 800 px wide is not a narrow iPad window: it keeps
    // the card the phone sheet gives it, not the one-line card.
    await page.setViewportSize({ width: 800, height: 360 });
    await page.waitForTimeout(300);
    const sideways = await page.evaluate(() => {
      const head = document.querySelector('.map-head');
      const title = head?.querySelector('h2');
      return title ? getComputedStyle(title).fontSize : '';
    });
    expect(sideways).not.toBe('18px');
    expect(faults).toEqual([]);
  });

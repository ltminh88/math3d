// The cards of the game are half-clear cream and take on the colour of what stands behind them:
// VLM's green words were left at 2.4 : 1 over the purple tower, at 3.1 : 1 over the workshop's wood
// and the forest's trees. Every word in sight when one of these screens opens (the levels, the page
// of the English stages, the start page, the village, the map) is measured against the picture
// behind it: 4.5 : 1, large ones 3 : 1.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { GRADE1_NAME, GRADE3_NAME, openAs } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-landscape', 'colours only, one browser is enough');
});

const FRAMES = [
  { width: 1194, height: 834 },
  { width: 412, height: 839 },
] as const;

interface Word {
  text: string;
  color: string;
  /** What the opacity of the element and of everything around it leaves of the colour. */
  solid: number;
  need: number;
  lines: number[][];
}

/** The words in sight under `root`: where their lines stand, their colour and what they need. */
function wordsInSight(page: Page, root: string) {
  return page.evaluate((selector) => {
    const words: Word[] = [];
    const walk = document.createTreeWalker(
      document.querySelector(selector) as Element,
      NodeFilter.SHOW_TEXT,
    );
    for (let node = walk.nextNode(); node; node = walk.nextNode()) {
      const el = node.parentElement as HTMLElement;
      const text = (node.nodeValue ?? '').trim();
      // The star before VLM's name, a lamp or an arrow is no word.
      if (!/[\p{L}\p{N}?]/u.test(text) || !el.checkVisibility({ opacityProperty: true })) continue;
      let solid = 1;
      for (let up: Element | null = el; up; up = up.parentElement)
        solid *= Number(getComputedStyle(up).opacity);
      // The signs of the village fade with their distance.
      if (solid < 1 && el.closest('.world-label')) continue;
      // Half a line at the edge of a list that scrolls has the ground beside the list behind it.
      const seen = { top: 0, left: 0, bottom: innerHeight, right: innerWidth };
      for (let up = el.parentElement; up; up = up.parentElement) {
        if (!/auto|scroll/.test(getComputedStyle(up).overflowY)) continue;
        const box = up.getBoundingClientRect();
        seen.top = Math.max(seen.top, box.top);
        seen.bottom = Math.min(seen.bottom, box.bottom);
      }
      const range = document.createRange();
      range.selectNodeContents(node);
      const lines = [...range.getClientRects()].filter(
        ({ width, top, right, bottom, left }) =>
          width > 4 &&
          top >= seen.top &&
          left >= seen.left &&
          bottom <= seen.bottom &&
          right <= seen.right,
      );
      const [first] = lines;
      if (!first) continue;
      const top = document.elementFromPoint(
        first.left + first.width / 2,
        first.top + first.height / 2,
      );
      if (top && !top.contains(el) && !el.contains(top)) continue;
      const style = getComputedStyle(el);
      const size = Number.parseFloat(style.fontSize);
      const large = size >= 24 || (size >= 18.66 && Number(style.fontWeight) >= 700);
      words.push({
        text: text.slice(0, 40),
        color: el.closest('svg') ? style.fill : style.color,
        solid,
        need: large ? 3 : 4.5,
        lines: lines.map((r) => [r.left, r.top, r.width, r.height].map(Math.round)),
      });
    }
    return words;
  }, root);
}

/** Which of these words stand out too little on the picture that was taken without them. */
function faint(page: Page, words: Word[], png: string) {
  return page.evaluate(
    async ({ words, png }) => {
      const image = new Image();
      image.src = `data:image/png;base64,${png}`;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = image.width;
      canvas.height = image.height;
      // Not on the graphics card: there every reading waited until the village behind was drawn.
      const context = canvas.getContext('2d', {
        willReadFrequently: true,
      }) as CanvasRenderingContext2D;
      context.drawImage(image, 0, 0);
      const light = (r = 0, g = 0, b = 0) => {
        const [x = 0, y = 0, z = 0] = [r, g, b].map((value) => {
          const s = value / 255;
          return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
        });
        return 0.2126 * x + 0.7152 * y + 0.0722 * z;
      };
      return words.flatMap(({ text, color, solid, need, lines }) => {
        const own = (color.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number);
        const ratios = lines.flatMap(([x = 0, y = 0, width = 1, height = 1]) => {
          const { data } = context.getImageData(x, y, width, height);
          return Array.from({ length: data.length / 4 }, (_, i) => {
            const behind = [...data.subarray(i * 4, i * 4 + 3)];
            const ground = light(...behind);
            const ink = light(...behind.map((v, c) => v + ((own[c] ?? 0) - v) * solid));
            return (Math.max(ink, ground) + 0.05) / (Math.min(ink, ground) + 0.05);
          });
        });
        // Nine tenths of the ground: the rest may be an underline or the edge of a card.
        const least = ratios.sort((a, b) => a - b)[Math.floor(ratios.length / 10)] ?? 0;
        return least < need ? [`"${text}" ${least.toFixed(1)} of ${need}`] : [];
      });
    },
    { words, png },
  );
}

async function expectWordsToStandOut(page: Page, root: string, what: string): Promise<void> {
  for (const frame of FRAMES) {
    await page.setViewportSize(frame);
    await expect(async () => {
      const words = await wordsInSight(page, root);
      expect(words.length, `${what}: words in sight`).toBeGreaterThan(3);
      const without = await page.addStyleTag({
        content: `*, *::before, *::after { color: transparent !important; transition: none !important }
          svg text { fill: transparent !important }`,
      });
      const picture = await page.screenshot({ scale: 'css' });
      await without.evaluate((tag) => (tag as Element).remove());
      const at = `${what} ${frame.width}x${frame.height}`;
      expect(await faint(page, words, picture.toString('base64')), at).toEqual([]);
    }).toPass({ timeout: 90_000 });
  }
}

for (const levels of [
  ['field', 'forest', 'city'],
  ['tower', 'garden', 'valley'],
  ['workshop', 'cave', 'market'],
  ['numberfort', 'island', 'look'],
] as const)
  test(`words stand out in the levels ${levels.join(', ')}`, async ({ page }) => {
    await openAs(page, GRADE3_NAME);
    await page.locator('#play').tap();
    await expect(page.locator('body')).toHaveClass(/playing/);
    await page.evaluate(() =>
      window.__game?.seedProgress({
        bridgeComplete: true,
        completedLevels: [
          'field',
          'forest',
          'city',
          'tower',
          'garden',
          'valley',
          'workshop',
          'cave',
          'market',
          'numberfort',
          'island',
        ],
      }),
    );
    for (const level of levels) {
      expect(await page.evaluate((id) => window.__game?.enterLevel(id), level)).toBe('entered');
      await expect(page.locator(`.${level}-panel button`).first()).toBeVisible();
      await expectWordsToStandOut(page, '.level-layer', level);
      await page.locator('.level-leave').tap();
      await expect(page.locator('.level-layer')).toHaveCount(0);
    }
  });

test('words stand out in the field while a new child plants', async ({ page }) => {
  await openAs(page, GRADE3_NAME);
  await page.locator('#play').tap();
  await expect(page.locator('body')).toHaveClass(/playing/);
  await page.evaluate(() => window.__game?.seedProgress({ bridgeComplete: true }));
  expect(await page.evaluate(() => window.__game?.enterLevel('field'))).toBe('entered');
  // Nothing to turn and nothing to hint at yet: both buttons rest, and their words are read too.
  await expect(page.locator('.field-tools button:disabled')).toHaveCount(2);
  await expectWordsToStandOut(page, '.level-layer', 'field, planting');
});

test('words stand out on the page of the English stages', async ({ page }) => {
  await openAs(page, GRADE1_NAME);
  await expect(page.locator('#english-home')).toBeVisible();
  await expectWordsToStandOut(page, '#english-home', 'English stages');
});

test('words stand out on the start page, in the village and on the map', async ({ page }) => {
  await openAs(page, GRADE3_NAME);
  await expect(page.locator('#play')).toBeVisible();
  await expectWordsToStandOut(page, '#welcome', 'start page');
  await page.locator('#play').tap();
  await expect(page.locator('body')).toHaveClass(/playing/);
  await page.evaluate(() => window.__game?.settleCamera());
  await expectWordsToStandOut(page, '#hud', 'village');
  await page.locator('#open-map').tap();
  await expect(page.locator('#world-map')).toBeVisible();
  await expectWordsToStandOut(page, '#world-map', 'map');
});

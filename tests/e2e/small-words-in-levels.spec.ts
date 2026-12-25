// Small words in a level stay readable on phones: the key-hint line under
// the answers is at least 13 px where it shows (touch screens hide it), the
// progress and guide cards carry no word under 13 px, and on a low sideways
// phone the toast takes the guide card's place instead of lying over the
// guide's words, the question panel, the leave button or the zoom group.
import { test } from '@playwright/test';
import { startPlaying } from './island-run-play-helpers';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'the frames are set by the test itself');
});

const LEVELS = [
  'cave',
  'market',
  'numberfort',
  'garden',
  'workshop',
  'valley',
  'forest',
  'tower',
  'city',
];
const FRAMES: Array<[number, number, boolean]> = [
  [667, 331, false],
  [667, 375, false],
  [740, 360, false],
  [812, 325, true],
  [844, 390, true],
  [360, 640, false],
  [375, 553, false],
  [390, 844, false],
];
const TOAST = 'Hôm nay bạn đã chơi phần này nhiều lần rồi. Lần này chơi để ôn, không có xu nhé.';

for (const lang of ['vi', 'en'])
  test(`small words and the toast in levels (${lang})`, async ({ page }) => {
    if (lang === 'en')
      await page.addInitScript(() =>
        localStorage.setItem('math3d.settings', JSON.stringify({ lang: 'en' })),
      );
    await startPlaying(page);
    await page.evaluate(
      (done) => window.__game?.seedProgress({ bridgeComplete: true, completedLevels: done }),
      LEVELS,
    );
    const faults: string[] = [];
    for (const level of LEVELS) {
      await page.evaluate((l) => window.__game?.enterLevel(l as never), level);
      await expect(page.locator(`.${level}-panel`)).toBeVisible();
      for (const [width, height, notch] of FRAMES) {
        await page.setViewportSize({ width, height });
        const cdp = await page.context().newCDPSession(page);
        await cdp.send('Emulation.setSafeAreaInsetsOverride', {
          insets: notch ? { left: 50, right: 50, bottom: 21 } : { left: 0, right: 0, bottom: 0 },
        });
        const found = await page.evaluate(
          ({ levelName, text }) => {
            const out: string[] = [];
            const smallIn = (sel: string) => {
              const card = document.querySelector(sel);
              if (!card) return;
              const walker = document.createTreeWalker(card, NodeFilter.SHOW_TEXT);
              for (let n = walker.nextNode(); n; n = walker.nextNode()) {
                const el = n.parentElement as HTMLElement;
                const word = (n.textContent ?? '').trim();
                if (!word || el.getClientRects().length === 0) continue;
                const size = Number.parseFloat(getComputedStyle(el).fontSize);
                if (/[A-Za-zÀ-ỹ]/.test(word) && size < 13)
                  out.push(`${sel} ${size}px "${word.slice(0, 30)}"`);
              }
            };
            smallIn(`.${levelName}-progress`);
            smallIn(`.${levelName}-guide`);
            const keys = document.querySelector(`.${levelName}-keys`) as HTMLElement | null;
            if (keys && keys.getClientRects().length > 0) {
              const size = Number.parseFloat(getComputedStyle(keys).fontSize);
              if (size < 13) out.push(`keys line ${size}px`);
            }
            if (innerWidth > innerHeight && innerHeight < 450) {
              const toast = document.querySelector('#toast') as HTMLElement;
              toast.textContent = text;
              toast.hidden = false;
              toast.style.animation = 'none';
              const r = toast.getBoundingClientRect();
              for (const sel of [
                `.${levelName}-guide`,
                `.${levelName}-panel`,
                '.level-leave',
                '.level-zoom',
              ]) {
                const el = document.querySelector(sel) as HTMLElement | null;
                if (!el || getComputedStyle(el).visibility === 'hidden') continue;
                const b = el.getBoundingClientRect();
                const ox = Math.min(r.right, b.right) - Math.max(r.left, b.left);
                const oy = Math.min(r.bottom, b.bottom) - Math.max(r.top, b.top);
                if (ox > 1 && oy > 1)
                  out.push(`toast over ${sel} ${Math.round(ox)}x${Math.round(oy)}`);
              }
              toast.hidden = true;
            }
            return out;
          },
          { levelName: level, text: TOAST },
        );
        for (const f of found)
          faults.push(`${level} ${width}x${height}${notch ? ' notch' : ''} ${f}`);
      }
      await page.locator('.level-leave').click();
      await expect.poll(() => page.evaluate(() => window.__game?.levelRunning())).toBe(false);
    }
    expect(faults, faults.join('\n')).toEqual([]);
  });

// On a phone held sideways the question of the Field and the remark on an answer share a column of
// about 110 px. A sum broken there ("? × 3 =" over "27") reads as two, so every sum the panel and
// the guide write has to stand on one line, in both languages.
import { type Page, test } from '@playwright/test';
import { enterFieldWithLongPlots, fieldState, typeNumber } from './field-long-plots';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';

test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'the frames are set by the test itself');
});

/** Phones held sideways, the first two with Safari's bars showing. */
const FRAMES = [
  { width: 667, height: 331 },
  { width: 844, height: 340 },
  { width: 667, height: 375 },
  { width: 740, height: 360 },
  { width: 915, height: 412 },
];

/** Every sum the panel and the guide write, and whether it stands on one line. */
const sumsOnScreen = (page: Page) =>
  page.evaluate(() => {
    const texts = document.querySelectorAll(
      '.field-prompt, .field-panel .feedback, .field-speech p',
    );
    return [...texts].flatMap((host) => {
      const letters: { node: Node; at: number }[] = [];
      const walker = document.createTreeWalker(host, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const node = walker.currentNode;
        for (let at = 0; at < (node.nodeValue ?? '').length; at++) letters.push({ node, at });
      }
      const sums = [...(host.textContent ?? '').matchAll(/[\d?]+ × [\d?]+(?: = [\d?]+)?/g)];
      return sums.map(({ 0: sum, index }) => {
        const tops = letters.slice(index, index + sum.length).flatMap(({ node, at }) => {
          const range = document.createRange();
          range.setStart(node, at);
          range.setEnd(node, at + 1);
          return node.nodeValue?.[at] === ' ' ? [] : [range.getBoundingClientRect().top];
        });
        return { sum, whole: Math.max(...tops) - Math.min(...tops) < 4 };
      });
    });
  });

for (const lang of ['vi', 'en'])
  test(`a phone held sideways, ${lang}: no sum is broken over two lines`, async ({ page }) => {
    await page.addInitScript(
      (settings) => localStorage.setItem('math3d.settings', settings),
      JSON.stringify({ lang }),
    );
    await enterFieldWithLongPlots(page, 3);
    await expect(page.locator('.field-pad')).toBeVisible();
    const broken: string[] = [];
    const look = async (when: string, least: number): Promise<void> => {
      for (const frame of FRAMES) {
        await page.setViewportSize(frame);
        const sums = await sumsOnScreen(page);
        expect(sums.length).toBeGreaterThanOrEqual(least);
        for (const { sum, whole } of sums)
          if (!whole) broken.push(`${frame.width}x${frame.height} ${when}: ${sum}`);
      }
    };
    // The panel's question and the guide's.
    await look('asked', 2);
    await typeNumber(page, (await fieldState(page))?.answer);
    await expect(page.locator('.field-next')).toBeVisible();
    // The remark names the sum both ways round, the guide the turned one.
    await look('answered', 4);
    expect(broken).toEqual([]);
  });

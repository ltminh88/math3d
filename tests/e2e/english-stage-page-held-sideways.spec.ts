// The stage page on a phone held sideways: in the 700–960 wide, ≤520 high
// band the stage number stands on one line and a stage name breaks only
// between words, in both languages, locked cards included. A big phone's
// notch eats the side margins, so the band runs to 960 and the notched
// windows are measured with their safe-area insets set. The maths and
// grade-1 Vietnamese pages share the same card grid, so they are measured too.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { GRADE1_NAME, openAs } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });

const WINDOWS = [
  [740, 360],
  [780, 360],
  [800, 360],
  [812, 375],
  [844, 390],
  [667, 375],
  [896, 414],
] as const;

/** Opens every block of the stage page, then measures every card on it. */
async function measure(page: Page): Promise<string[]> {
  // Opened by script: two quick real taps on the same spot are one tap to the game.
  await page.locator('.english-home-block-header[aria-expanded="false"]').evaluateAll((headers) => {
    for (const header of headers) (header as HTMLElement).click();
  });
  await page.waitForTimeout(80);
  return page.evaluate(async () => {
    await document.fonts.ready;
    const out: string[] = [];
    const linesOf = (node: Node): DOMRect[] => {
      const range = document.createRange();
      range.selectNodeContents(node);
      return [...range.getClientRects()].filter((l) => l.width > 1);
    };
    const wordBreaks = (el: Element): boolean => {
      for (const node of el.childNodes) {
        if (node.nodeType !== Node.TEXT_NODE) continue;
        const text = node.textContent ?? '';
        for (const match of text.matchAll(/\S+/g)) {
          const range = document.createRange();
          range.setStart(node, match.index);
          range.setEnd(node, match.index + match[0].length);
          const rects = [...range.getClientRects()].filter((l) => l.width > 1);
          if (new Set(rects.map((l) => Math.round(l.top))).size > 1) return true;
        }
      }
      return false;
    };
    for (const card of document.querySelectorAll<HTMLElement>('#english-home .english-home-card')) {
      const box = card.getBoundingClientRect();
      const label = card.getAttribute('aria-label') ?? card.textContent?.trim() ?? '';
      if (box.height < 44) out.push(`"${label}" card ${Math.round(box.height)} tall`);
      for (const part of card.querySelectorAll('.english-home-card-stage, strong, small')) {
        const tops = new Set<number>();
        for (const node of part.childNodes) {
          if (node.nodeType !== Node.TEXT_NODE) continue;
          for (const line of linesOf(node)) {
            tops.add(Math.round(line.top));
            if (
              line.left < box.left - 0.5 ||
              line.right > box.right + 0.5 ||
              line.top < box.top - 0.5 ||
              line.bottom > box.bottom + 0.5
            )
              out.push(`"${label}" words outside the card`);
          }
        }
        if (part.classList.contains('english-home-card-stage') && tops.size > 1)
          out.push(`"${label}" stage number on ${tops.size} lines`);
        if (wordBreaks(part))
          out.push(`"${label}" a word breaks in the middle of "${part.textContent?.trim()}"`);
      }
    }
    return [...new Set(out)];
  });
}

for (const lang of ['vi', 'en'] as const)
  test(`stage cards hold together on a phone held sideways (${lang})`, async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop-chromium', 'the test opens every window itself');
    await page.addInitScript((l) => {
      localStorage.setItem('math3d.settings', JSON.stringify({ lang: l }));
    }, lang);
    await openAs(page, GRADE1_NAME);
    await expect(page.locator('#english-home')).toBeVisible();
    const faults: string[] = [];
    for (const [width, height] of WINDOWS) {
      await page.setViewportSize({ width, height });
      faults.push(...(await measure(page)).map((f) => `${lang} english ${width}x${height}: ${f}`));
    }
    // Wider letters, as on Linux: the same windows again.
    await page.addStyleTag({ content: '* { letter-spacing: 0.012em !important; }' });
    for (const [width, height] of WINDOWS) {
      await page.setViewportSize({ width, height });
      faults.push(
        ...(await measure(page)).map((f) => `${lang} english wide ${width}x${height}: ${f}`),
      );
    }
    await page.evaluate(() => {
      for (const style of document.querySelectorAll('style'))
        if (style.textContent?.includes('0.012em')) style.remove();
    });
    // With a notch: the side insets narrow the page, so even a 956 wide
    // phone leaves four columns too little room for the stage number.
    const cdp = await page.context().newCDPSession(page);
    for (const [width, height, side] of [
      [812, 375, 50],
      [844, 390, 47],
      [896, 414, 48],
      [932, 430, 59],
      [956, 440, 62],
    ] as const) {
      await page.setViewportSize({ width, height });
      await cdp.send('Emulation.setSafeAreaInsetsOverride', {
        insets: { left: side, right: side, bottom: 21 },
      });
      faults.push(
        ...(await measure(page)).map((f) => `${lang} english notch ${width}x${height}: ${f}`),
      );
    }
    await cdp.send('Emulation.setSafeAreaInsetsOverride', {
      insets: { left: 0, right: 0, bottom: 0 },
    });
    // The maths and grade-1 Vietnamese pages share the grid.
    for (const subject of ['maths', 'vietnamese'] as const) {
      await page.locator(`.home-subject-tab[data-subject="${subject}"]`).click();
      await expect(page.locator('#english-home')).toHaveAttribute('data-subject', subject);
      for (const [width, height] of [
        [740, 360],
        [844, 390],
      ] as const) {
        await page.setViewportSize({ width, height });
        faults.push(
          ...(await measure(page)).map((f) => `${lang} ${subject} ${width}x${height}: ${f}`),
        );
      }
    }
    expect(faults, faults.slice(0, 12).join('\n')).toEqual([]);
  });

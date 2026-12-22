// On iPad and short-window frames the five floating blocks of a maths level
// (leave button, zoom group, guide card, progress badge, question panel) used
// to cover each other: the centred guide card slid under the panel or over
// the leave/zoom buttons, the zoom group sat on the progress badge in
// portrait, and the tower floor badge clipped the guide card. Measured on all
// ten levels at twelve frames; every pair must stay clear, nothing may leave
// the screen, and the buttons keep their 44 px floor.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitForStoreBoot } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-landscape', 'the frames are set by the test itself');
});

const LEVELS = [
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
];
const FRAMES: Array<[number, number]> = [
  [768, 1024],
  [810, 1080],
  [820, 1180],
  [834, 1194],
  [1024, 1366],
  [1024, 768],
  [1080, 810],
  [1180, 820],
  [1194, 834],
  [1280, 720],
  [1366, 1024],
  [960, 600],
];

async function boot(page: Page, done: string[]): Promise<void> {
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').click();
  await expect(page.locator('body')).toHaveClass(/playing/);
  await page.evaluate(
    (d) => window.__game?.seedProgress({ bridgeComplete: true, completedLevels: d }),
    done,
  );
}

async function violations(page: Page, region: string): Promise<string[]> {
  return page.evaluate((r) => {
    const blocks: Array<[string, Element | null]> = [
      ['leave', document.querySelector('.level-leave')],
      ['zoom', document.querySelector('.level-zoom')],
      ['guide', document.querySelector(r === 'field' ? '.field-speech' : `.${r}-guide`)],
      ['progress', document.querySelector(`.${r}-progress`)],
      ['panel', document.querySelector(`.${r}-panel`)],
    ];
    const rects = blocks.flatMap(([name, el]) => {
      if (!el || (el as HTMLElement).hidden) return [];
      const b = el.getBoundingClientRect();
      return b.width > 0 && b.height > 0 ? [{ name, b }] : [];
    });
    const out: string[] = [];
    for (const { name, b } of rects) {
      if (
        b.left < -0.5 ||
        b.top < -0.5 ||
        b.right > innerWidth + 0.5 ||
        b.bottom > innerHeight + 0.5
      )
        out.push(
          `${name} off-screen ${Math.round(b.left)},${Math.round(b.top)}..${Math.round(b.right)},${Math.round(b.bottom)} of ${innerWidth}x${innerHeight}`,
        );
    }
    for (const [i, a] of rects.entries())
      for (const c of rects.slice(i + 1)) {
        const w = Math.min(a.b.right, c.b.right) - Math.max(a.b.left, c.b.left);
        const h = Math.min(a.b.bottom, c.b.bottom) - Math.max(a.b.top, c.b.top);
        if (w > 0.5 && h > 0.5)
          out.push(`${a.name} x ${c.name} overlap ${Math.round(w)}x${Math.round(h)}`);
      }
    for (const btn of document.querySelectorAll('.level-leave, .level-zoom__button')) {
      const b = btn.getBoundingClientRect();
      if (b.width > 0 && (b.width < 44 || b.height < 44))
        out.push(`${btn.className} is ${Math.round(b.width)}x${Math.round(b.height)}`);
    }
    return out;
  }, region);
}

for (const [index, region] of LEVELS.entries()) {
  test(`${region}: leave, zoom, guide, progress and panel stay clear on iPad frames`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1080, height: 810 });
    await boot(page, LEVELS.slice(0, index));
    await page.evaluate((r) => window.__game?.teleportToGate(r), region);
    const interact = page.locator('#interact');
    await expect(interact).toBeVisible();
    await interact.click();
    await expect(page.locator(`.${region}-panel`)).toBeVisible();
    await page.waitForTimeout(400);
    const bad: string[] = [];
    for (const [width, height] of FRAMES) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(200);
      for (const v of await violations(page, region)) bad.push(`${width}x${height}: ${v}`);
    }
    expect(bad).toEqual([]);
  });
}

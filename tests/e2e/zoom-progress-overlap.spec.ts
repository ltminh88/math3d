// The in-level +/− zoom buttons must not cover the progress badge on a
// portrait phone, and stay at least 44 px targets.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitForStoreBoot } from './legacy-live-save-fixtures';
import { openChallengeRound } from './open-challenge-round';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });

const CHAIN = [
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
] as const;
const REGIONS = [
  'workshop',
  'valley',
  'cave',
  'market',
  'numberfort',
  'garden',
  'forest',
  'city',
  'tower',
] as const;
const SIZES: ReadonlyArray<readonly [number, number]> = [
  [375, 667],
  [360, 740],
  [412, 839],
];

async function enter(page: Page, region: string): Promise<void> {
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').click();
  await expect(page.locator('body')).toHaveClass(/playing/);
  const done = CHAIN.slice(0, CHAIN.indexOf(region as (typeof CHAIN)[number]));
  await page.evaluate(
    (d) => window.__game?.seedProgress({ bridgeComplete: true, completedLevels: d }),
    done,
  );
  await page.evaluate((r) => window.__game?.teleportToGate(r), region);
  const interact = page.locator('#interact');
  await expect(interact).toBeVisible();
  await interact.click();
  await expect(page.locator(`.${region}-panel`)).toBeVisible();
  await page.waitForTimeout(400);
}

type Rect = [number, number, number, number];

test('zoom buttons clear the progress badge on portrait phones', async ({ page }) => {
  const violations: string[] = [];
  for (const region of REGIONS) {
    await page.setViewportSize({ width: 375, height: 667 });
    await enter(page, region);
    for (const [width, height] of SIZES) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(300);
      const m = await page.evaluate((r) => {
        const box = (e: Element | null): Rect | null => {
          if (!e) return null;
          const b = e.getBoundingClientRect();
          return [b.x, b.y, b.width, b.height];
        };
        return {
          zoom: box(document.querySelector('.level-zoom')),
          progress: box(document.querySelector(`.${r}-progress`)),
          guide: box(document.querySelector(`.${r}-guide`)),
          panel: box(document.querySelector(`.${r}-panel`)),
          leave: box(document.querySelector('.level-leave, .leave-button, [class*=leave]')),
          buttons: [...document.querySelectorAll('.level-zoom__button')].map((b) => {
            const rect = b.getBoundingClientRect();
            return [rect.width, rect.height] as const;
          }),
        };
      }, region);
      const label = `${region} ${width}x${height} zoom=${JSON.stringify(m.zoom)} progress=${JSON.stringify(m.progress)} guide=${JSON.stringify(m.guide)} panel=${JSON.stringify(m.panel)} leave=${JSON.stringify(m.leave)}`;
      expect(m.zoom, label).not.toBeNull();
      expect(m.progress, label).not.toBeNull();
      const [zx, zy, zw, zh] = m.zoom as Rect;
      const [px, py, pw, ph] = m.progress as Rect;
      const overlaps = zx < px + pw && px < zx + zw && zy < py + ph && py < zy + zh;
      if (overlaps) violations.push(label);
      const guide = m.guide as Rect | null;
      if (
        guide &&
        zx < guide[0] + guide[2] &&
        guide[0] < zx + zw &&
        zy < guide[1] + guide[3] &&
        guide[1] < zy + zh
      )
        violations.push(`${label}: zoom covers the guide`);
      for (const [w, h] of m.buttons) {
        expect(w, `${label}: zoom button width`).toBeGreaterThanOrEqual(44);
        expect(h, `${label}: zoom button height`).toBeGreaterThanOrEqual(44);
      }
    }
  }
  expect(violations, violations.join('\n')).toEqual([]);
});

test('while the closing challenge hides the badge, zoom and guide keep their usual places', async ({
  page,
}, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'the frames are set here; one project');
  // The tower's badge is the tallest, so its zoom group would reach lowest without the badge.
  await openChallengeRound(page, 'tower');
  const seen: string[] = [];
  const check = async (state: string) => {
    for (const [width, height] of [[360, 640] as const, ...SIZES]) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(300);
      const m = await page.evaluate(() => {
        const box = (s: string) =>
          (document.querySelector(s) as HTMLElement).getBoundingClientRect().toJSON() as DOMRect;
        return {
          hidden: (document.querySelector('.tower-progress') as HTMLElement).hidden,
          zoom: box('.level-zoom'),
          panel: box('.reasoning-round'),
          guide: box('.tower-guide'),
        };
      });
      expect(m.hidden).toBe(true);
      const at = `${state}, ${width}x${height}`;
      const covered = Math.round(m.zoom.bottom - m.panel.top);
      if (covered > 0) seen.push(`${at}: zoom covers ${covered}px of the panel`);
      if (m.guide.width < width - 25) seen.push(`${at}: the guide is ${m.guide.width}px wide`);
    }
  };
  await check('asking');
  // The panel grows with the hint, up towards the zoom buttons.
  for (let rung = 0; rung < 3; rung++) await page.locator('.reasoning-round__hint').click();
  await check('with a hint');
  expect(seen).toEqual([]);
});

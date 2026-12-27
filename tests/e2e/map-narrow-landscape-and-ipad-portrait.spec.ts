// The big map on a narrow phone held sideways and on an iPad held upright: the place name, the
// enter button and the first stage rows stand in the panel together, the panel itself does not
// scroll (only the stage list does), and no place on the map lies under the panel.
import { type Page, test } from '@playwright/test';
import { allRegions } from '../../src/config/expansion-region-lookup';
import { computeWorldMapView } from '../../src/map/map-view-transform';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';

test.describe.configure({ timeout: SLOW_TEST_MS * 2 });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'the frames are set by the test itself');
});

const NARROW = [
  [667, 375],
  [667, 331],
  [640, 360],
  [693, 320],
  [568, 320],
] as const;
const SPLIT = [
  [748, 720],
  [748, 744],
  [748, 790],
  [782, 796],
  [795, 810],
  [795, 834],
] as const;
const IPAD_PORTRAIT = [
  [744, 1058],
  [768, 1024],
  [810, 1080],
  [820, 1180],
  [834, 1194],
] as const;

async function openLookOnMap(page: Page, width: number, height: number, en = false): Promise<void> {
  if (en)
    await page.addInitScript(() =>
      localStorage.setItem('math3d.settings', JSON.stringify({ lang: 'en' })),
    );
  await page.setViewportSize({ width, height });
  await page.goto('/');
  await page.waitForFunction(() => '__game' in window, undefined, { timeout: 120_000 });
  await page.locator('.profile-card').first().tap();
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
        'valley',
        'garden',
        'numberfort',
        'market',
        'workshop',
        'cave',
        'island',
        'look',
      ],
    }),
  );
  await page.locator('#open-map').tap();
  await expect(page.locator('#world-map')).toBeVisible();
  await page
    .locator('#world-map')
    .evaluate((el) => Promise.all(el.getAnimations({ subtree: true }).map((a) => a.finished)));
  await page.locator('.map-region', { hasText: 'Look' }).first().tap();
  await page.waitForTimeout(500);
}

async function faults(page: Page, rowsWanted: number, nameFoot = 11): Promise<string[]> {
  const size = page.viewportSize();
  if (!size) throw new Error('no viewport');
  const view = computeWorldMapView(size.width, size.height);
  const places = allRegions().map(({ id, center }) => ({
    id,
    x: size.width / 2 + (center[0] - view.cx) * view.scale,
    y: size.height / 2 + (center[1] - view.cz) * view.scale,
  }));
  return page.evaluate(
    ({ places, rowsWanted, nameFoot }) => {
      const out: string[] = [];
      const panel = document.querySelector('.map-panel');
      if (!panel) return ['no panel'];
      const pb = panel.getBoundingClientRect();
      if (panel.scrollHeight > panel.clientHeight + 1)
        out.push(`panel scrolls ${panel.scrollHeight - panel.clientHeight}px`);
      const inside = (label: string, el: Element | null) => {
        if (!el) return out.push(`${label} missing`);
        const r = el.getBoundingClientRect();
        if (
          r.top < pb.top - 1 ||
          r.bottom > pb.bottom + 1 ||
          r.left < pb.left - 1 ||
          r.right > pb.right + 1
        )
          out.push(
            `${label} outside panel ${Math.round(r.top)}-${Math.round(r.bottom)} vs ${Math.round(pb.top)}-${Math.round(pb.bottom)}`,
          );
      };
      const name = document.querySelector('.map-detail > strong');
      inside('name', name);
      if (name && name.scrollWidth > name.clientWidth + 1)
        out.push(`name cut: ${name.textContent}`);
      inside('enter', document.querySelector('.map-enter'));
      inside('places row', document.querySelector('.map-regions'));
      inside('gate switches', document.querySelector('.map-level-switches'));
      // One gate switch whole and the edge of the next: a child can tell there is another book.
      const switches = document.querySelector('.map-level-switches')?.getBoundingClientRect();
      const buttons = [...document.querySelectorAll('.map-level-switch')].map((b) =>
        b.getBoundingClientRect(),
      );
      if (switches && buttons.length > 1) {
        const whole = buttons.some(
          (b) => b.left >= switches.left - 1 && b.right <= switches.right + 1,
        );
        const edge = buttons.some(
          (b) =>
            (b.left < switches.right - 1 && b.right > switches.right + 1) ||
            (b.left < switches.left - 1 && b.right > switches.left + 1),
        );
        if (!whole) out.push('no gate switch whole in sight');
        const hidden = buttons.some(
          (b) => b.right <= switches.left + 1 || b.left >= switches.right - 1,
        );
        if (hidden && !edge) out.push('no edge of the next gate switch in sight');
      }
      const list = document.querySelector('.map-replay-list')?.getBoundingClientRect();
      const rows = [...document.querySelectorAll('.map-replay-stage')].filter((row) => {
        const r = row.getBoundingClientRect();
        return (
          list && r.top >= list.top - 1 && r.bottom <= list.bottom + 1 && r.bottom <= pb.bottom + 1
        );
      }).length;
      if (rows < rowsWanted) out.push(`only ${rows} whole stage rows in sight`);
      for (const place of places)
        if (
          place.x + 11 > pb.left &&
          place.x - 11 < pb.right &&
          place.y + nameFoot > pb.top &&
          place.y - 11 < pb.bottom
        )
          out.push(`${place.id} under the panel`);
      return out;
    },
    { places, rowsWanted, nameFoot },
  );
}

test.describe('vi', () => {
  test.use({ locale: 'vi-VN' });
  for (const [width, height] of NARROW)
    test(`narrow sideways ${width}x${height}: name, enter and two rows together`, async ({
      page,
    }) => {
      await openLookOnMap(page, width, height);
      expect(await faults(page, 2)).toEqual([]);
    });
  for (const [width, height] of IPAD_PORTRAIT)
    test(`iPad upright ${width}x${height} vi: name, enter and three rows together`, async ({
      page,
    }) => {
      await openLookOnMap(page, width, height);
      expect(await faults(page, 3)).toEqual([]);
    });
  test('narrow sideways 568x320: long place names stand whole', async ({ page }) => {
    await openLookOnMap(page, 568, 320);
    for (const place of ['meadow', 'valley']) {
      // Bring the place into its row first, as a child scrolling the row would.
      await page.evaluate((id) => {
        const button = document.querySelector<HTMLElement>(`[data-region="${id}"]`);
        const row = button?.parentElement;
        if (button && row) row.scrollLeft = button.offsetLeft - row.offsetLeft;
      }, place);
      await page.locator(`[data-region="${place}"]`).tap();
      await page.waitForTimeout(400);
      const cut = await page.evaluate(() => {
        const name = document.querySelector('.map-detail > strong');
        return name ? name.scrollWidth - name.clientWidth : 999;
      });
      expect(cut, place).toBeLessThanOrEqual(1);
    }
  });
  test('half an iPad vi: no place or its name under the panel', async ({ page }) => {
    await openLookOnMap(page, 748, 790);
    for (const [width, height] of SPLIT) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(400);
      expect(await faults(page, 1, 32), `${width}x${height}`).toEqual([]);
    }
  });
});

test.describe('en', () => {
  test.use({ locale: 'en-US' });
  for (const [width, height] of IPAD_PORTRAIT)
    test(`iPad upright ${width}x${height} en: name, enter and three rows together`, async ({
      page,
    }) => {
      await openLookOnMap(page, width, height, true);
      expect(await faults(page, 3)).toEqual([]);
    });
  test('half an iPad en: no place or its name under the panel', async ({ page }) => {
    await openLookOnMap(page, 748, 790, true);
    for (const [width, height] of SPLIT) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(400);
      expect(await faults(page, 1, 32), `${width}x${height}`).toEqual([]);
    }
  });
});

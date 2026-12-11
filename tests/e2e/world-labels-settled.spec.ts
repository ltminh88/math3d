// The VLM label is the quest marker ("!") and the tap-to-talk button. After #239
// it stayed hidden on phones: the camera pan after Play swept it over the HUD,
// the 12 px show margin kept it hidden, and the parity tap-to-milo scenario failed
// because the label anchor was null. The label must show as soon as the game starts,
// and any fully-clear label must show once the camera settles.
import { type Page, test } from '@playwright/test';
import { startPlaying } from './island-run-play-helpers';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';

test.describe.configure({ timeout: SLOW_TEST_MS });

async function play(page: Page): Promise<void> {
  await startPlaying(page);
}

test('the VLM label shows after Play and its centre is tappable', async ({ page }) => {
  await play(page);
  // The reviewer measured the label still hidden 3 s after Play on a phone.
  await page.waitForTimeout(3000);
  await expect(page.locator('#milo-label')).toBeVisible();
  await page.evaluate(() => window.__game?.settleCamera());
  await expect(page.locator('#milo-label')).toBeVisible();
  const box = await page.locator('#milo-label').boundingBox();
  expect(box).not.toBeNull();
  if (!box) throw new Error('milo label has no bounding box');
  const centre = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  const hit = await page.evaluate(({ x, y }) => {
    const el = document.elementFromPoint(x, y) as HTMLElement | null;
    return el?.closest('#milo-label') ? 'milo-label' : (el?.id ?? el?.tagName ?? null);
  }, centre);
  expect(hit).toBe('milo-label');
});

test('the VLM label shows even where it overlaps HUD chrome', async ({ page }, testInfo) => {
  // Measured on mobile-pixel: standing at (-3, -2) the label box overlaps the
  // lesson button by 13 x 9 px, so the blocker rule hides it without the fix.
  test.skip(testInfo.project.name !== 'mobile-pixel', 'overlap measured on mobile-pixel only');
  await play(page);
  await page.evaluate(() => window.__game?.teleport(-3, -2));
  await page.evaluate(() => window.__game?.settleCamera());
  // Let the camera settle and the frame loop apply the overlap decision for the
  // new position first: right after the teleport the label still shows the old
  // (visible) state, and the hide takes about 2 s on a slow renderer, so
  // asserting at once would pass even without the fix.
  await page.waitForTimeout(5000);
  await expect(page.locator('#milo-label')).toBeVisible();
});

type LabelAnchor = {
  id: string;
  at: [number, number, number];
  offset: 'ABOVE' | 'BELOW' | 'GARDEN';
};

// World anchors of every floating label, from the region and gate configs:
// VLM, bridge, signpost, level gates (label height 4.6, garden gate lifted one
// label height), and region labels (labelHeight from the region config).
const LABEL_ANCHORS: LabelAnchor[] = [
  { id: 'milo-label', at: [-3, 3.5, 1.5], offset: 'ABOVE' },
  { id: 'bridge-label', at: [7, 0.8, 0], offset: 'BELOW' },
  { id: 'signpost-label', at: [-30.5, 5.6, 3.2], offset: 'ABOVE' },
  { id: 'gate-field-label', at: [29, 4.6, -14.5], offset: 'ABOVE' },
  { id: 'gate-forest-label', at: [37.2, 4.6, 13.4], offset: 'ABOVE' },
  { id: 'gate-city-label', at: [58.5, 4.6, 7.6], offset: 'ABOVE' },
  { id: 'gate-tower-label', at: [60.6, 4.6, -14.2], offset: 'ABOVE' },
  { id: 'gate-garden-label', at: [21.8, 4.6, -6], offset: 'GARDEN' },
  { id: 'gate-valley-label', at: [44, 4.6, -36.5], offset: 'ABOVE' },
  { id: 'gate-workshop-label', at: [50.5, 4.6, 37], offset: 'ABOVE' },
  { id: 'gate-cave-label', at: [-27, 4.6, 30], offset: 'ABOVE' },
  { id: 'gate-market-label', at: [-35, 4.6, -30], offset: 'ABOVE' },
  { id: 'gate-numberfort-label', at: [61.5, 4.6, -2], offset: 'ABOVE' },
  { id: 'gate-island-label', at: [-8, 4.6, 10], offset: 'ABOVE' },
  { id: 'garden-label', at: [17, 5, -2], offset: 'ABOVE' },
  { id: 'meadow-label', at: [36, 5, -20], offset: 'ABOVE' },
  { id: 'forest-label', at: [34, 6, 22], offset: 'ABOVE' },
  { id: 'city-label', at: [57, 8, 20], offset: 'ABOVE' },
  { id: 'tower-label', at: [57, 13, -22], offset: 'ABOVE' },
  { id: 'valley-label', at: [40, 5, -37], offset: 'ABOVE' },
  { id: 'workshop-label', at: [45, 5, 38], offset: 'ABOVE' },
  { id: 'cave-label', at: [-32, 6, 32], offset: 'ABOVE' },
  { id: 'market-label', at: [-32, 5, -30], offset: 'ABOVE' },
  { id: 'numberfort-label', at: [61, 5, -2], offset: 'ABOVE' },
  { id: 'island-label', at: [-6, 5, 13], offset: 'ABOVE' },
  { id: 'look-label', at: [-12, 5, -32], offset: 'ABOVE' },
];

test('a fully-clear label shows once the camera settles', async ({ page }) => {
  await play(page);
  await page.evaluate(() => window.__game?.settleCamera());
  // The settled re-show needs 30 still frames, which takes seconds on a slow
  // renderer, so poll the invariant instead of asserting once.
  await expect
    .poll(
      async () => {
        const r = await page.evaluate((anchors) => {
          const par = (
            window as unknown as {
              __parity: {
                project: (v: unknown) => {
                  x: number;
                  y: number;
                  visible: boolean;
                  distance: number;
                };
                camera: {
                  position: { clone: () => { set: (x: number, y: number, z: number) => unknown } };
                };
              };
            }
          ).__parity;
          const blockers: { x: number; y: number; w: number; h: number }[] = [];
          for (const sel of [
            '.hud-left > *',
            '.bottom-bar > *',
            '#touch-controls > *',
            '#minimap',
            '#interact',
          ]) {
            for (const el of document.querySelectorAll(sel)) {
              const h = el as HTMLElement;
              if (h.hidden || h.offsetWidth === 0 || h.offsetHeight === 0) continue;
              const r = h.getBoundingClientRect();
              blockers.push({ x: r.x, y: r.y, w: r.width, h: r.height });
            }
          }
          const qualified: string[] = [];
          const stuck: string[] = [];
          for (const a of anchors) {
            const el = document.getElementById(a.id) as HTMLElement | null;
            if (!el) continue;
            const wasHidden = el.hidden;
            el.hidden = false;
            const r = el.getBoundingClientRect();
            el.hidden = wasHidden;
            const size = { w: r.width, h: r.height };
            const v = par.camera.position.clone().set(a.at[0], a.at[1], a.at[2]);
            const proj = par.project(v);
            const opacity = Math.max(0, Math.min(1, 1 - (proj.distance - 70) / 70));
            if (!proj.visible || opacity <= 0) continue;
            const lift = a.offset === 'BELOW' ? 15 : a.offset === 'GARDEN' ? -56 : 0;
            const dy = a.offset === 'BELOW' ? 0 : -1;
            const box = {
              x: proj.x - 0.5 * size.w,
              y: proj.y + dy * size.h + lift,
              w: size.w,
              h: size.h,
            };
            const overlaps = blockers.some(
              (b) =>
                box.x < b.x + b.w &&
                b.x < box.x + box.w &&
                box.y < b.y + b.h &&
                b.y < box.y + box.h,
            );
            if (overlaps) continue;
            qualified.push(a.id);
            if (wasHidden) stuck.push(a.id);
          }
          return { qualified, stuck };
        }, LABEL_ANCHORS);
        return r.stuck.length === 0 && r.qualified.length > 0
          ? 'ok'
          : `stuck: ${r.stuck.join(',') || 'none'}; qualified: ${r.qualified.join(',') || 'none'}`;
      },
      { timeout: 60_000 },
    )
    .toBe('ok');
});

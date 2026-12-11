// The VLM label is the quest marker ("!") and the tap-to-talk button. A HUD-overlap
// rule once kept it hidden on phones: the camera pan after Play swept it over the HUD,
// the 12 px show margin kept it hidden, and the parity tap-to-milo scenario failed
// because the label anchor was null. The label must show as soon as the game starts,
// and any fully-clear label must show once the camera settles.
import { type Page, test } from '@playwright/test';
import { EXPANSION_SIGNPOSTS, LABELED_SIGNPOST_ID } from '../../src/config/expansion-signposts';
import { LEVEL_GATES } from '../../src/config/level-gate-config';
import { REGIONS } from '../../src/config/regions';
import { SETTLE_MARGIN } from '../../src/ui/world-label-box';
import { startPlaying } from './island-run-play-helpers';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';

test.describe.configure({ timeout: SLOW_TEST_MS });

async function play(page: Page): Promise<void> {
  await startPlaying(page);
}

/**
 * Waits until the frame loop has run `count` times. The label overlap decision is
 * applied once per frame, so after a teleport the state is settled after a few
 * frames — unlike a fixed wait, this stops as soon as the frames have run, and
 * it never passes on a stale state from before the frames ran.
 */
async function waitFrames(page: Page, count: number): Promise<void> {
  await page.evaluate((n) => {
    return new Promise<void>((resolve) => {
      let seen = 0;
      const tick = () => {
        seen += 1;
        if (seen >= n) resolve();
        else requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }, count);
}

test('the VLM label shows after Play and its centre is tappable', async ({ page }) => {
  await play(page);
  // The label must show promptly after Play — a label that stays hidden for
  // tens of seconds is the bug this case guards, so the poll is bounded at
  // 10 s. Before the first frame runs every label reports visible at 0,0, so
  // the poll also requires a real position — otherwise it would pass on the
  // unpositioned label.
  await expect
    .poll(
      async () => {
        const label = page.locator('#milo-label');
        if (!(await label.isVisible())) return false;
        const box = await label.boundingBox();
        return !!box && (box.x !== 0 || box.y !== 0);
      },
      { timeout: 10_000 },
    )
    .toBe(true);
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
  const transformOf = () =>
    page.evaluate(() => (document.getElementById('milo-label') as HTMLElement).style.transform);
  const before = await transformOf();
  await page.evaluate(() => window.__game?.teleport(-3, -2));
  await page.evaluate(() => window.__game?.settleCamera());
  // The overlap decision runs every other world frame and the hidden state
  // takes ~2 s to apply on a slow renderer, so a short frame wait can still
  // read the old visible state and pass without the exemption. Poll instead
  // until the transform has changed from before the teleport (the label was
  // repositioned for the new spot) and is stable across two reads 30 frames
  // apart (the decision for the new position has run and settled). Without
  // the exemption the label stays hidden at the new spot, its transform is
  // never written for that position, and this poll times out.
  await expect
    .poll(
      async () => {
        const first = await transformOf();
        if (first === '' || first === before) return false;
        await waitFrames(page, 30);
        return (await transformOf()) === first;
      },
      { timeout: 60_000 },
    )
    .toBe(true);
  await expect(page.locator('#milo-label')).toBeVisible();
});

type LabelAnchor = {
  id: string;
  at: [number, number, number];
  offset: 'ABOVE' | 'BELOW' | 'GARDEN';
};

// Gate and signpost label heights, and the garden gate lift, live in
// world-labels.ts and are not exported, so they are copied here — the positions
// come from the configs and cannot drift from them.
const GATE_LABEL_HEIGHT = 4.6;
const SIGNPOST_LABEL_HEIGHT = 5.6;

const signpost = EXPANSION_SIGNPOSTS.find((p) => p.id === LABELED_SIGNPOST_ID);
if (!signpost) throw new Error('labelled signpost missing from the config');

// World anchors of every floating label, from the configs: gate positions from
// the level-gate config, region centres and label heights from the region config,
// the signpost position from the signpost config. VLM and bridge are fixed
// anchors in world-labels.ts (not exported), so they are copied here. The
// workbook gate stays out — no workbook unit is ready in this test.
const LABEL_ANCHORS: LabelAnchor[] = [
  { id: 'milo-label', at: [-3, 3.5, 1.5], offset: 'ABOVE' },
  { id: 'bridge-label', at: [7, 0.8, 0], offset: 'BELOW' },
  {
    id: 'signpost-label',
    at: [signpost.position[0], SIGNPOST_LABEL_HEIGHT, signpost.position[1]],
    offset: 'ABOVE',
  },
  ...LEVEL_GATES.filter((g) => g.levelId !== 'look-wb').map((g) => ({
    id: `gate-${g.levelId}-label`,
    at: [g.position[0], GATE_LABEL_HEIGHT, g.position[1]] as [number, number, number],
    offset: (g.levelId === 'garden' ? 'GARDEN' : 'ABOVE') as 'ABOVE' | 'GARDEN',
  })),
  ...REGIONS.filter((r) => r.id !== 'village').map((r) => ({
    id: `${r.id}-label`,
    at: [r.center[0], r.labelHeight, r.center[1]] as [number, number, number],
    offset: 'ABOVE' as const,
  })),
];

test('a fully-clear label shows once the camera settles', async ({ page }) => {
  await play(page);
  await page.evaluate(() => window.__game?.settleCamera());
  // The VLM label is exempt from the blocker rule, so it cannot prove the
  // settled re-show — require at least one other label to qualify.
  const anchors = LABEL_ANCHORS.filter((a) => a.id !== 'milo-label');
  // The settled re-show needs 30 still frames, which takes seconds on a slow
  // renderer, so poll the invariant instead of asserting once. A settled label
  // only re-shows once it is SETTLE_MARGIN clear of every blocker, so the
  // invariant uses that same margin: a label closer than that is hidden
  // correctly, not stuck.
  await expect
    .poll(
      async () => {
        const r = await page.evaluate(
          ({ list, margin }) => {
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
                    position: {
                      clone: () => { set: (x: number, y: number, z: number) => unknown };
                    };
                  };
                };
              }
            ).__parity;
            const blockers: { x: number; y: number; w: number; h: number }[] = [];
            for (const sel of [
              '.hud-left > *',
              '.bottom-bar > *',
              '#touch-controls > *',
              '.topbar > *',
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
            for (const a of list) {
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
                  box.x - margin < b.x + b.w &&
                  b.x < box.x + box.w + margin &&
                  box.y - margin < b.y + b.h &&
                  b.y < box.y + box.h + margin,
              );
              if (overlaps) continue;
              qualified.push(a.id);
              if (wasHidden) stuck.push(a.id);
            }
            return { qualified, stuck };
          },
          { list: anchors, margin: SETTLE_MARGIN },
        );
        return r.stuck.length === 0 && r.qualified.length > 0
          ? 'ok'
          : `stuck: ${r.stuck.join(',') || 'none'}; qualified: ${r.qualified.join(',') || 'none'}`;
      },
      { timeout: 60_000 },
    )
    .toBe('ok');
});

test('no visible label hides behind the top bar during the opening pan', async ({ page }) => {
  await play(page);
  // Wait until the frame loop has positioned the labels: before the first frame
  // every label reports visible at 0,0, which would false-positive against the
  // top bar.
  await expect
    .poll(
      async () => {
        const box = await page.locator('#milo-label').boundingBox();
        return !!box && (box.x !== 0 || box.y !== 0);
      },
      { timeout: 60_000 },
    )
    .toBe(true);
  // Sample the opening pan: a gate label sweeps under the top bar right after
  // Play, so any visible label overlapping a top-bar child at any sample is a
  // violation. Samples are paced by frames, not wall-clock time, so they track
  // the pan itself on a slow renderer. At least one non-VLM label must be seen
  // shown, or the case would pass vacuously with every label hidden.
  const violations: string[] = [];
  const shownEver = new Set<string>();
  for (let i = 0; i < 10; i++) {
    const found = await page.evaluate(() => {
      const topbar = document.querySelector('.topbar');
      if (!topbar) return { hits: [], shown: [] };
      const tops: { x: number; y: number; w: number; h: number }[] = [];
      for (const child of topbar.children) {
        const h = child as HTMLElement;
        if (h.hidden || h.offsetWidth === 0 || h.offsetHeight === 0) continue;
        const b = h.getBoundingClientRect();
        tops.push({ x: b.x, y: b.y, w: b.width, h: b.height });
      }
      const hits: string[] = [];
      const shown: string[] = [];
      for (const el of document.querySelectorAll('.world-label')) {
        const h = el as HTMLElement;
        // The VLM label is exempt from the blocker rule by design, so it
        // cannot prove the top bar is a blocker.
        if (h.id === 'milo-label') continue;
        if (h.hidden) continue;
        const b = h.getBoundingClientRect();
        if (b.width === 0 || b.height === 0) continue;
        if (b.x === 0 && b.y === 0) continue;
        shown.push(h.id);
        for (const t of tops) {
          if (b.x < t.x + t.w && t.x < b.x + b.width && b.y < t.y + t.h && t.y < b.y + b.height) {
            hits.push(h.id);
          }
        }
      }
      return { hits, shown };
    });
    violations.push(...found.hits);
    for (const id of found.shown) shownEver.add(id);
    await waitFrames(page, 2);
  }
  expect(violations).toEqual([]);
  expect(shownEver.size).toBeGreaterThan(0);
});

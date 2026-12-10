// World labels must never draw over the HUD: on iPad portrait the English Island gate
// label landed under the "Luyện tập hôm nay" button at the village start. At spawn, no
// visible world label may intersect any HUD panel, and the VLM label must stay visible
// (the parity scenario tap-to-milo taps it). A label in the empty gap between the
// joystick and the buttons must also stay visible — the gap is not HUD chrome.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitForStoreBoot } from './legacy-live-save-fixtures';

test.describe.configure({ timeout: SLOW_TEST_MS });

async function play(page: Page): Promise<void> {
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').click();
  await expect(page.locator('body')).toHaveClass(/playing/);
  await page.evaluate(() => window.__game?.seedProgress({ bridgeComplete: true }));
  await page.evaluate(() => window.__game?.settleCamera());
  // Wait until the labels are actually projected (the world loop runs every 2nd
  // frame and is slow to start on SwiftShader; a fixed wait leaves them at 0,0
  // and the check passes vacuously). Wait on the VLM label, which stands clear of
  // the HUD — the island gate label may legitimately be hidden by the fix.
  await page.waitForFunction(() => {
    const el = document.getElementById('milo-label');
    return el && el.style.transform !== '' && !el.hidden;
  });
}

interface Box {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

interface LabelCheck {
  labels: Box[];
  blockers: Box[];
  overlaps: { label: string; blocker: string; area: number }[];
}

/** Visible world-label boxes vs the HUD chrome they must never cover. The blockers are
 * only the things the child TOUCHES — `button`, `a`, `[role="button"]` inside the HUD
 * panels, plus the joystick, `#minimap` and `#interact` when shown. The bodies of info
 * panels (`#quest-card`, the player card, `.controls-hint`) are NOT blockers: a label
 * over them is allowed, as on main. */
async function labelCheck(page: Page): Promise<LabelCheck> {
  return page.evaluate(() => {
    const rect = (el: Element): Box => {
      const r = el.getBoundingClientRect();
      return { id: el.id || el.className, x: r.x, y: r.y, width: r.width, height: r.height };
    };
    const labels = [...document.querySelectorAll('.world-label')]
      .filter((el) => !(el as HTMLElement).hidden && el.getBoundingClientRect().width > 0)
      .map(rect);
    const hud = document.getElementById('hud');
    const blockers: Box[] = [];
    if (hud) {
      const add = (el: Element | null) => {
        if (!el) return;
        const h = el as HTMLElement;
        if (!h.hidden && h.getBoundingClientRect().width > 0) blockers.push(rect(el));
      };
      for (const sel of ['.hud-left', '.bottom-bar', '#touch-controls']) {
        const panel = hud.querySelector(sel);
        if (panel) {
          for (const el of panel.querySelectorAll('button, a, [role="button"]')) add(el);
        }
      }
      add(hud.querySelector('#joystick'));
      add(hud.querySelector('#minimap'));
      add(hud.querySelector('#interact'));
    }
    const overlaps: LabelCheck['overlaps'] = [];
    for (const label of labels) {
      for (const blocker of blockers) {
        const w =
          Math.min(label.x + label.width, blocker.x + blocker.width) - Math.max(label.x, blocker.x);
        const h =
          Math.min(label.y + label.height, blocker.y + blocker.height) -
          Math.max(label.y, blocker.y);
        if (w > 0 && h > 0) overlaps.push({ label: label.id, blocker: blocker.id, area: w * h });
      }
    }
    return { labels, blockers, overlaps };
  });
}

/** Drags the canvas horizontally: yaw -= dx * 0.006 (world-input). */
async function dragYaw(page: Page, dx: number): Promise<void> {
  const box = await page.locator('canvas').first().boundingBox();
  if (!box) throw new Error('no canvas');
  const startX = box.x + box.width / 2;
  const startY = box.y + box.height / 2;
  await page.mouse.move(startX, startY);
  await page.mouse.down();
  await page.mouse.move(startX + dx, startY, { steps: 10 });
  await page.mouse.up();
}

test('no world label overlaps the HUD at the village start', async ({ page }, testInfo) => {
  await play(page);
  const check = await labelCheck(page);
  await page.screenshot({ path: testInfo.outputPath('world-labels-hud.png') });
  expect(
    check.overlaps,
    `labels overlapping HUD: ${JSON.stringify(check.overlaps)} (labels: ${check.labels.length}, blockers: ${check.blockers.length})`,
  ).toEqual([]);
  // The check above passes even if every label is hidden, so assert something is
  // actually on screen — and the VLM label in particular, which tap-to-milo taps.
  expect(check.labels.length, 'at least one world label is visible').toBeGreaterThan(0);
  expect(
    check.labels.some((l) => l.id === 'milo-label'),
    `VLM label visible (labels: ${JSON.stringify(check.labels.map((l) => l.id))})`,
  ).toBe(true);
});

test('a label in the gap between joystick and buttons stays visible', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'tablet-portrait', 'touch-controls layout is portrait-only');
  // Boots the game and then turns the camera, so it needs more than the usual slow
  // timeout on a slow renderer.
  test.setTimeout(360_000);
  await play(page);
  await page.evaluate(() => window.__game?.teleport(3.5, -2));
  // Turn the camera in small steps (one big drag does not land the same way);
  // after four the island gate label sits in the touch-controls gap.
  for (let i = 0; i < 4; i++) {
    await dragYaw(page, 50);
    await page.evaluate(() => window.__game?.settleCamera());
    await page.waitForTimeout(500);
  }
  const gap = await page.evaluate(() => {
    const rect = (el: Element) => {
      const r = el.getBoundingClientRect();
      return { id: el.id, x: r.x, y: r.y, width: r.width, height: r.height };
    };
    const label = document.getElementById('gate-island-label');
    const touch = document.getElementById('touch-controls');
    const kids = touch ? [...touch.children].map(rect) : [];
    return {
      label: label ? { ...rect(label), hidden: (label as HTMLElement).hidden } : null,
      touch: touch ? rect(touch) : null,
      kids,
    };
  });
  await page.screenshot({ path: testInfo.outputPath('world-labels-gap.png') });
  expect(gap.label, 'island gate label exists').not.toBeNull();
  expect(gap.label?.hidden, 'island gate label is visible').toBe(false);
  const label = gap.label as Box;
  const touch = gap.touch as Box;
  // The label sits inside the touch-controls band …
  expect(label.y + label.height > touch.y && label.y < touch.y + touch.height).toBe(true);
  // … but over the empty gap, not over any button.
  for (const kid of gap.kids) {
    const w = Math.min(label.x + label.width, kid.x + kid.width) - Math.max(label.x, kid.x);
    const h = Math.min(label.y + label.height, kid.y + kid.height) - Math.max(label.y, kid.y);
    expect(w <= 0 || h <= 0, `label overlaps ${kid.id}`).toBe(true);
  }
});

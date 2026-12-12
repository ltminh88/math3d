// World labels must never draw over the HUD: on iPad portrait the English Island gate
// label landed under the "Luyện tập hôm nay" button at the village start. At spawn, no
// visible world label may intersect any HUD panel, and the VLM label must stay visible;
// a label in the gap between joystick and buttons must also stay visible (not HUD chrome).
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
 * the VISIBLE elements inside the HUD panels — not the panels themselves, which span
 * the full width (a label in the empty gap between the joystick and the buttons is
 * allowed) — plus #minimap and #interact when shown. */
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
        if (panel) for (const child of panel.children) add(child);
      }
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

// At 810x1080 the HUD column sits above the world labels (z-index), so a label
// that only peeks out from behind the quest card is still a bug: unreadable.
test('no visible label peeks out from behind the quest card at 810x1080', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'tablet-portrait', '810x1080 is the tablet-portrait size');
  await play(page);
  const check = await page.evaluate(() => {
    const rect = (el: Element) => {
      const r = el.getBoundingClientRect();
      return { id: el.id || el.className, x: r.x, y: r.y, width: r.width, height: r.height };
    };
    const labels = [...document.querySelectorAll('.world-label')]
      .filter((el) => !(el as HTMLElement).hidden && el.getBoundingClientRect().width > 0)
      .map(rect);
    const hudLeft = document.querySelector('.hud-left');
    const cards = hudLeft
      ? [...hudLeft.children]
          .filter((el) => !(el as HTMLElement).hidden && el.getBoundingClientRect().width > 0)
          .map(rect)
      : [];
    const overlaps: { label: string; card: string; area: number }[] = [];
    for (const label of labels) {
      for (const card of cards) {
        const w = Math.min(label.x + label.width, card.x + card.width) - Math.max(label.x, card.x);
        const h =
          Math.min(label.y + label.height, card.y + card.height) - Math.max(label.y, card.y);
        if (w > 0 && h > 0) overlaps.push({ label: label.id, card: card.id, area: w * h });
      }
    }
    return { labels: labels.map((l) => l.id), cards: cards.map((c) => c.id), overlaps };
  });
  await page.screenshot({ path: testInfo.outputPath('world-labels-quest-card.png') });
  // The overlap check passes even if every label is hidden, so assert VLM is on screen.
  expect(check.labels.length, 'at least one world label is visible').toBeGreaterThan(0);
  expect(check.labels).toContain('milo-label');
  expect(
    check.overlaps,
    `visible labels overlapping .hud-left: ${JSON.stringify(check.overlaps)} (labels: ${JSON.stringify(check.labels)}, cards: ${JSON.stringify(check.cards)})`,
  ).toEqual([]);
});

test('a label in the gap between joystick and buttons stays visible', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'tablet-portrait', 'touch-controls layout is portrait-only');
  // Boots the game and then turns the camera, so it needs more than the usual slow
  // timeout on a slow renderer.
  test.setTimeout(360_000);
  await play(page);
  // Stand 9 units from the bridge mouth: nearer than 8 the "Qua cầu" button fills this gap.
  await page.evaluate(() => window.__game?.teleport(-4, -6));
  // Turn the camera in small steps (one big drag does not land the same way);
  // after three the island gate label sits in the touch-controls gap.
  for (let i = 0; i < 3; i++) {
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

test('the island gate label hides under the cross-bridge button', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'tablet-portrait', 'touch-controls layout is portrait-only');
  // Boots the game and then turns the camera, like the gap test above.
  test.setTimeout(360_000);
  await play(page);
  // Beside the bridge mouth the button shows, in the gap where the label would land.
  await page.evaluate(() => window.__game?.teleport(3.5, -2));
  for (let i = 0; i < 4; i++) {
    await dragYaw(page, 50);
    await page.evaluate(() => window.__game?.settleCamera());
    await page.waitForTimeout(500);
  }
  await expect(page.locator('#interact')).toBeVisible();
  await expect(page.locator('#interact')).toContainText('Qua cầu');
  // The labels are laid out on world frames; without these the check could read the
  // layout of the drag before, where the joystick hides the label instead.
  await page.evaluate(async () => {
    for (let i = 0; i < 12; i++) await new Promise((done) => requestAnimationFrame(done));
  });
  const check = await labelCheck(page);
  await page.screenshot({ path: testInfo.outputPath('world-labels-cross-bridge.png') });
  expect(check.blockers.map((b) => b.id)).toContain('interact');
  expect(check.overlaps, `labels overlapping HUD: ${JSON.stringify(check.overlaps)}`).toEqual([]);
  expect(check.labels.map((l) => l.id)).not.toContain('gate-island-label');
  expect(check.labels.map((l) => l.id)).toContain('milo-label');
});

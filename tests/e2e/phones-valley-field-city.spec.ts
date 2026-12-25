// Small phone faults in the Valley, the Field and the City: empty panel halves, board
// figures under the round card, lengths lying on letters. The frames are set by each test.
import { type Page, test } from '@playwright/test';
import { startPlaying } from './island-run-play-helpers';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { openChallengeRound } from './open-challenge-round';
import { openLevel } from './phone-sideways-panel-faults';

test.describe.configure({ timeout: SLOW_TEST_MS * 2 });
test.use({ contextOptions: { reducedMotion: 'reduce' } });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'desktop-chromium', 'the frames are set by the test itself');
});

const settle = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<void>((done) => {
        const next = (left: number): void => {
          if (left) requestAnimationFrame(() => next(left - 1));
          else done();
        };
        next(4);
      }),
  );

const present = async (page: Page, skill: string, tier: 1 | 2 | 3, seed = 1) => {
  await page.evaluate(([s, t, n]) => window.__levelSweep?.present(s, n, t), [
    skill,
    tier,
    seed,
  ] as const);
  await settle(page);
};

test('the valley panel hugs its words and its tools stand with the prompt', async ({ page }) => {
  await openLevel(page, 'valley', 'vi');
  // A question card at 740x360: no empty half under the prompt, none under the panel.
  await page.setViewportSize({ width: 740, height: 360 });
  await present(page, 'geo-shape-classify', 1);
  const card = await page.evaluate(() => {
    const box = (sel: string) => document.querySelector(sel)?.getBoundingClientRect();
    const panel = box('.valley-panel');
    const prompt = box('.valley-prompt');
    const tools = box('.valley-tools');
    const steps = box('.kit-step-card__steps');
    if (!panel || !prompt || !tools || !steps) throw new Error('valley panel parts missing');
    return {
      emptyBelow: panel.bottom - Math.max(tools.bottom, steps.bottom),
      toolsBelowPrompt: tools.top - prompt.bottom,
      toolsLeftOfSteps: steps.left - tools.right,
    };
  });
  expect(card.emptyBelow, 'empty panel under the question').toBeLessThanOrEqual(20);
  expect(card.toolsBelowPrompt, 'tools under the prompt').toBeLessThanOrEqual(90);
  expect(card.toolsLeftOfSteps, 'tools in the prompt column').toBeGreaterThanOrEqual(-4);
  // A board action at 667x375: the panel ends where its words end.
  await page.setViewportSize({ width: 667, height: 375 });
  await present(page, 'geo-count-right-angles', 1);
  const action = await page.evaluate(() => {
    const panel = document.querySelector('.valley-panel')?.getBoundingClientRect();
    const tools = document.querySelector('.valley-tools')?.getBoundingClientRect();
    if (!panel || !tools) throw new Error('valley panel parts missing');
    return panel.bottom - tools.bottom;
  });
  expect(action, 'empty panel under the action').toBeLessThanOrEqual(20);
});

test('valley figures and lengths stay clear of the round card', async ({ page }) => {
  await openLevel(page, 'valley', 'vi');
  const clear = () =>
    page.evaluate(() => {
      const card = document.querySelector('.valley-progress')?.getBoundingClientRect();
      if (!card) throw new Error('round card missing');
      const hits: string[] = [];
      for (const el of document.querySelectorAll('.valley-chip, .valley-target')) {
        const r = el.getBoundingClientRect();
        const x = Math.min(r.right, card.right) - Math.max(r.left, card.left);
        const y = Math.min(r.bottom, card.bottom) - Math.max(r.top, card.top);
        if (x > 2 && y > 2)
          hits.push(
            `${el.textContent?.trim() || el.getAttribute('aria-label')} ${Math.round(x)}x${Math.round(y)}`,
          );
      }
      return hits;
    });
  await page.setViewportSize({ width: 812, height: 325 });
  await present(page, 'geo-shape-classify', 1);
  expect(await clear(), 'shapes C and D at 812x325').toEqual([]);
  await page.setViewportSize({ width: 844, height: 390 });
  await present(page, 'geo-solid-identify', 3);
  expect(await clear(), 'block lengths at 844x390').toEqual([]);
});

test('turned block lengths do not lie on the block letters', async ({ page }) => {
  await openLevel(page, 'valley', 'vi');
  const overlaps = () =>
    page.evaluate(() => {
      const hits: string[] = [];
      const sizes = [...document.querySelectorAll('.valley-chip--size')];
      const letters = [...document.querySelectorAll('.valley-chip--letter')];
      for (const size of sizes)
        for (const letter of letters) {
          const a = size.getBoundingClientRect();
          const b = letter.getBoundingClientRect();
          const x = Math.min(a.right, b.right) - Math.max(a.left, b.left);
          const y = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
          if (x > 1 && y > 1)
            hits.push(
              `${size.textContent} on ${letter.textContent} ${x.toFixed(1)}x${y.toFixed(1)}`,
            );
        }
      return hits;
    });
  for (const [width, height] of [
    [375, 553],
    [667, 375],
  ] as const) {
    await page.setViewportSize({ width, height });
    await present(page, 'geo-solid-identify', 2, 13);
    for (let turn = 0; turn < 4; turn++) {
      expect(await overlaps(), `${width}x${height} turn ${turn}`).toEqual([]);
      await page.locator('.valley-turn').nth(1).click();
      await settle(page);
    }
  }
});

test('no dashed ring waits in the top-left corner for its place', async ({ page }) => {
  await openLevel(page, 'valley', 'vi');
  await page.setViewportSize({ width: 740, height: 360 });
  const stray = await page.evaluate(() => {
    window.__levelSweep?.present('geo-shape-classify', 1, 1);
    // Measured in the same task, before the next frame places the board marks.
    return [...document.querySelectorAll('.valley-target, .valley-chip')]
      .filter((el) => {
        const r = el.getBoundingClientRect();
        const shown = getComputedStyle(el).visibility !== 'hidden';
        return shown && r.left < 24 && r.top < 24;
      })
      .map((el) => el.textContent?.trim() || el.getAttribute('aria-label'));
  });
  expect(stray).toEqual([]);
  await settle(page);
  await expect(page.locator('.valley-target').first()).toBeVisible();
});

test('the field number keys stay inside their panel', async ({ page }) => {
  await page.setViewportSize({ width: 700, height: 521 });
  await openLevel(page, 'field', 'vi');
  // A missing-factor round of stage 3, which answers on the number pad.
  await page.evaluate(() => {
    window.__game?.seedStageProgress('field', [2, 2]);
    let state = 3005;
    Math.random = () => {
      state |= 0;
      state = (state + 0x6d2b79f5) | 0;
      let t = Math.imul(state ^ (state >>> 15), 1 | state);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  });
  await page.locator('.level-leave').click();
  await page.evaluate(() => window.__game?.enterLevel('field' as never));
  await expect(page.locator('.field-pad')).toBeVisible();
  const outside = () =>
    page.evaluate(() => {
      const panel = document.querySelector('.field-panel')?.getBoundingClientRect();
      if (!panel) throw new Error('field panel missing');
      return [...document.querySelectorAll('.field-pad .kit-pad__key')]
        .map((key) => key.getBoundingClientRect())
        .filter((r) => r.width > 0 && (r.left < panel.left - 1 || r.right > panel.right + 1))
        .map(
          (r) => `${Math.round(r.left)}..${Math.round(r.right)} past ${Math.round(panel.right)}`,
        );
    });
  expect(await outside(), 'keys at 700x521').toEqual([]);
  await page.setViewportSize({ width: 320, height: 568 });
  await settle(page);
  expect(await outside(), 'keys at 320x568').toEqual([]);
});

test('a city floor stays tall enough to tap with the second hint open', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await startPlaying(page);
  await page.evaluate(async () => {
    window.__game?.seedProgress({ bridgeComplete: true, completedLevels: ['field', 'forest'] });
    await window.__game?.seedStageProgress('city', [2, 2, 2, 2, 2]);
    let state = 6004;
    Math.random = () => {
      state |= 0;
      state = (state + 0x6d2b79f5) | 0;
      let t = Math.imul(state ^ (state >>> 15), 1 | state);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    window.__game?.enterLevel('city' as never);
  });
  await expect(page.locator('.city-panel')).toBeVisible();
  // The last stage takes turns: a delivery, then the building whose windows are counted.
  const first = await page.evaluate(() => window.__city?.state());
  await page.locator(`.city-choices [data-value="${first?.product}"]`).click();
  await expect(page.locator('.city-next')).toBeVisible();
  await page.waitForTimeout(700);
  await page.locator('.city-next').click();
  await expect.poll(() => page.evaluate(() => window.__city?.state().kind)).toBe('windows');
  await page.locator('.city-hint-button').click();
  await page.locator('.city-hint-button').click();
  await settle(page);
  const gap = await page.evaluate(() => {
    const floors = [0, 1].map((f) => window.__city?.point(`floor:${f}`)?.y ?? 0);
    return (floors[0] ?? 0) - (floors[1] ?? 0);
  });
  expect(gap, 'one floor at 360x640 with the second hint open').toBeGreaterThanOrEqual(16);
});

test('four short answers stand two and two, in the garden and the challenge', async ({ page }) => {
  const rows = (selector: string) =>
    page.evaluate((sel) => {
      const tops = [...document.querySelectorAll(`${sel} .kit-choices button`)].map((b) =>
        Math.round(b.getBoundingClientRect().top),
      );
      return [...new Set(tops)].map((top) => tops.filter((t) => t === top).length);
    }, selector);
  await page.setViewportSize({ width: 375, height: 667 });
  await openLevel(page, 'garden', 'vi');
  await page.evaluate(() => window.__levelSweep?.present('unknown-mul-div', 1, 1));
  await settle(page);
  expect(await rows('.garden-panel'), 'garden answers at 375x667').toEqual([2, 2]);
  await page.locator('.level-leave').click();
  await page.waitForTimeout(500);
  // Seed 3 draws a story whose first step is four short answers to choose from;
  // another draw may ask with a multi-select, a verdict or a pad.
  await page.addInitScript(() => {
    let state = 3;
    Math.random = () => {
      state |= 0;
      state = (state + 0x6d2b79f5) | 0;
      let t = Math.imul(state ^ (state >>> 15), 1 | state);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  });
  await openChallengeRound(page, 'tower');
  await page.setViewportSize({ width: 640, height: 360 });
  await settle(page);
  const scroll = await page.evaluate(() => {
    const panel = document.querySelector('.reasoning-round') as HTMLElement;
    return panel.scrollHeight - panel.clientHeight;
  });
  expect(scroll, 'challenge panel at 640x360').toBeLessThanOrEqual(1);
  expect(await rows('.reasoning-round'), 'challenge answers at 640x360').toEqual([2, 2]);
});

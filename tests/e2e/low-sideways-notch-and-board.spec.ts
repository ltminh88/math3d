// Low sideways phones with a notch (59 px each side): the question panel must
// not lie over the guide words, the round card, the zoom group or the leave
// button, and nothing may sit under the notch. The valley board targets keep
// their size and stand clear of the panel; the field cells keep their size.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitForStoreBoot } from './legacy-live-save-fixtures';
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
        next(6);
      }),
  );

interface Box {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

const boxes = (page: Page, selectors: Record<string, string>) =>
  page.evaluate((sels) => {
    const out: Record<string, Box | null> = {};
    for (const [name, sel] of Object.entries(sels)) {
      const el = document.querySelector(sel);
      if (!el) {
        out[name] = null;
        continue;
      }
      const r = el.getBoundingClientRect();
      out[name] = { left: r.left, right: r.right, top: r.top, bottom: r.bottom };
    }
    return out;
  }, selectors);

function faults(width: number, found: Record<string, Box | null>): string[] {
  const wrong: string[] = [];
  const panel = found.panel;
  if (!panel) return ['no panel'];
  for (const [name, box] of Object.entries(found)) {
    if (!box) {
      wrong.push(`${name} missing`);
      continue;
    }
    if (box.left < 58) wrong.push(`${name} under the left notch (${Math.round(box.left)})`);
    if (box.right > width - 58)
      wrong.push(`${name} under the right notch (${Math.round(box.right)})`);
    if (name === 'panel') continue;
    const x = Math.min(box.right, panel.right) - Math.max(box.left, panel.left);
    const y = Math.min(box.bottom, panel.bottom) - Math.max(box.top, panel.top);
    if (x > 1 && y > 1) wrong.push(`panel over ${name} by ${Math.round(x)}x${Math.round(y)}`);
  }
  return wrong;
}

const scrollOf = (page: Page, selector: string) =>
  page.evaluate((sel) => {
    const el = document.querySelector(sel) as HTMLElement;
    return { y: el.scrollHeight - el.clientHeight, x: el.scrollWidth - el.clientWidth };
  }, selector);

test('garden and valley panels stand clear of the left column on a notched phone', async ({
  page,
}) => {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setSafeAreaInsetsOverride', {
    insets: { left: 59, right: 59, bottom: 21 },
  });
  for (const level of ['garden', 'valley'] as const) {
    await openLevel(page, level, 'vi');
    for (const [width, height] of [
      [693, 320],
      [812, 325],
      [844, 340],
    ] as const) {
      await page.setViewportSize({ width, height });
      await settle(page);
      const found = await boxes(page, {
        panel: `.${level}-panel`,
        guide: `.${level}-guide`,
        progress: `.${level}-progress`,
        zoom: '.level-zoom',
        leave: '.level-leave',
      });
      const scroll = await scrollOf(page, `.${level}-panel`);
      console.log(`notch ${level} ${width}x${height} scroll ${scroll.y}/${scroll.x}`);
      expect(faults(width, found), `${level} at ${width}x${height} with a notch`).toEqual([]);
    }
    await page.locator('.level-leave').click();
    await page.waitForTimeout(400);
  }
});

async function enterField(page: Page, width: number, height: number) {
  await page.addInitScript(() => {
    localStorage.setItem('math3d.settings', JSON.stringify({ lang: 'vi' }));
    let state = 7;
    Math.random = () => {
      state |= 0;
      state = (state + 0x6d2b79f5) | 0;
      let t = Math.imul(state ^ (state >>> 15), 1 | state);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  });
  await page.setViewportSize({ width, height });
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').click();
  await page.evaluate(() => window.__game?.seedProgress({ bridgeComplete: true }));
  await page.evaluate(() => window.__game?.teleportToGate('field'));
  await page.locator('#interact').click();
  await page.waitForFunction(() => window.__field?.state().phase === 'planting');
  await page.waitForTimeout(600);
}

test('field panel and speech stand clear on a notched phone, cells keep their size', async ({
  page,
}) => {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setSafeAreaInsetsOverride', {
    insets: { left: 59, right: 59, bottom: 21 },
  });
  for (const [width, height] of [
    [693, 320],
    [812, 325],
    [844, 340],
  ] as const) {
    await enterField(page, width, height);
    await settle(page);
    const found = await boxes(page, {
      panel: '.field-panel',
      speech: '.field-speech',
      zoom: '.level-zoom',
      leave: '.level-leave',
    });
    const scroll = await scrollOf(page, '.field-panel');
    console.log(`notch field ${width}x${height} scroll ${scroll.y}/${scroll.x}`);
    expect(faults(width, found), `field at ${width}x${height} with a notch`).toEqual([]);
    await page.locator('.level-leave').click();
    await page.waitForTimeout(400);
  }
  await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: {} });
  // Cell centres on screen, the same seeded round at each frame: no smaller
  // than they were before the panel took more width.
  for (const [width, height, least] of [
    [667, 331, 15],
    [740, 360, 24],
    [812, 325, 20],
  ] as const) {
    await enterField(page, width, height);
    const dx = await page.evaluate(() => {
      const f = window.__field;
      const a = f?.point(f.cellId(0, 0));
      const b = f?.point(f.cellId(0, 1));
      return a && b ? Math.hypot(b.x - a.x, b.y - a.y) : 0;
    });
    console.log(`field cell ${width}x${height} ${dx.toFixed(1)} px`);
    expect(dx, `field cell at ${width}x${height}`).toBeGreaterThanOrEqual(least);
    await page.locator('.level-leave').click();
    await page.waitForTimeout(400);
  }
});

test('valley board targets keep their size and stand clear of the panel', async ({ page }) => {
  await openLevel(page, 'valley', 'vi');
  for (const [width, height] of [
    [667, 331],
    [693, 320],
    [640, 360],
    [812, 325],
    [568, 320],
  ] as const) {
    await page.setViewportSize({ width, height });
    for (const skill of ['geo-shape-classify', 'geo-midpoint']) {
      await page.evaluate((s) => window.__levelSweep?.present(s, 1, 1), skill);
      await settle(page);
      const m = await page.evaluate(() => {
        const panel = document.querySelector('.valley-panel')?.getBoundingClientRect();
        const rects = [...document.querySelectorAll('.valley-target')].map((t) =>
          t.getBoundingClientRect(),
        );
        const centers = rects.map((r) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 }));
        let nearest = Infinity;
        for (let i = 0; i < centers.length; i++)
          for (let j = i + 1; j < centers.length; j++) {
            const a = centers[i] as { x: number; y: number };
            const b = centers[j] as { x: number; y: number };
            nearest = Math.min(nearest, Math.hypot(a.x - b.x, a.y - b.y));
          }
        return {
          n: rects.length,
          min: Math.min(...rects.map((r) => Math.min(r.width, r.height))),
          nearest,
          under: panel
            ? centers.filter(
                (c) =>
                  c.x >= panel.left &&
                  c.x <= panel.right &&
                  c.y >= panel.top &&
                  c.y <= panel.bottom,
              ).length
            : -1,
          panelWidth: panel ? Math.round(panel.width) : 0,
        };
      });
      console.log(
        `valley ${width}x${height} ${skill} targets ${m.n} min ${m.min.toFixed(0)} nearest ${m.nearest.toFixed(1)} panel ${m.panelWidth}`,
      );
      expect(m.n, `targets at ${width}x${height} ${skill}`).toBeGreaterThan(0);
      expect(m.min, `smallest target at ${width}x${height} ${skill}`).toBeGreaterThanOrEqual(44);
      expect(m.under, `targets under the panel at ${width}x${height} ${skill}`).toBe(0);
      expect(m.nearest, `nearest centres at ${width}x${height} ${skill}`).toBeGreaterThanOrEqual(
        25,
      );
    }
  }
});

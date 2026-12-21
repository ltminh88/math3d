// The fence sides a child taps to walk the perimeter: the visible line is thin and
// the invisible hit stroke shrinks with the board picture on small frames, so at
// 375x667 and 740x360 a tap a finger's width off the line missed the side. Each
// side's hit band must stay at least 44 px tall/wide on screen and a tap 20 px
// off the line must still walk that side.
import { type Locator, type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitForStoreBoot } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });

const DONE = ['field', 'forest', 'city', 'tower', 'garden', 'valley'];

async function press(target: Locator, tap: boolean): Promise<void> {
  await target.scrollIntoViewIfNeeded();
  if (tap) await target.tap();
  else await target.click();
}

/** Answers every step of the ruler round correctly so the fence round opens. */
async function finishRound(page: Page, tap: boolean): Promise<void> {
  for (let guard = 0; guard < 8; guard++) {
    const s = await page.evaluate(() => window.__workshop?.state());
    if (!s || s.station === 'fence') return;
    if (s.roundComplete) {
      await press(page.locator('.workshop-next'), tap);
      await page.waitForTimeout(350);
      continue;
    }
    const step = s.steps[s.stepIndex];
    if (!step) return;
    const row = page.locator('.workshop-panel .kit-step').last();
    if (step.kind === 'number') {
      const value = String(step.answer);
      if (tap) {
        for (const d of value)
          await press(row.locator('.kit-pad__key', { hasText: new RegExp(`^${d}$`) }), true);
        await press(row.locator('.kit-pad__key--ok'), true);
      } else {
        await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
        await page.keyboard.type(value);
        await page.keyboard.press('Enter');
      }
    } else if (step.kind === 'choice') {
      await press(row.locator('.kit-choices button').nth(step.index), tap);
    } else if (step.kind === 'verdict') {
      await press(row.locator(`[data-verdict="${step.answer}"]`), tap);
    } else if (step.kind === 'multi') {
      for (const i of step.indexes) await press(row.locator('.kit-multi__option').nth(i), tap);
      await press(row.locator('.kit-multi__done'), tap);
    } else if (step.kind === 'order') {
      for (const tileIndex of step.answer) {
        await press(
          row
            .locator('.kit-order__bank')
            .getByRole('button', { name: step.tiles[tileIndex] as string, exact: true }),
          tap,
        );
      }
      await press(row.locator('.kit-order__done'), tap);
    } else if (step.kind === 'match') {
      for (let i = 0; i < step.left.length; i++) {
        await press(
          row
            .locator('.kit-match__column')
            .first()
            .getByRole('button', { name: step.left[i] as string, exact: true }),
          tap,
        );
        await press(
          row
            .locator('.kit-match__column')
            .nth(1)
            .getByRole('button', {
              name: step.right[step.pairs[i] as number] as string,
              exact: true,
            }),
          tap,
        );
      }
      await press(row.locator('.kit-match__done'), tap);
    } else {
      throw new Error(`fence spec: cannot play ${step.kind}`);
    }
    await page.waitForTimeout(350);
  }
}

async function enterFence(page: Page, tap: boolean): Promise<void> {
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').click();
  await expect(page.locator('body')).toHaveClass(/playing/);
  await page.evaluate(
    (done) => window.__game?.seedProgress({ bridgeComplete: true, completedLevels: done }),
    DONE,
  );
  await page.evaluate(() => window.__game?.teleportToGate('workshop'));
  const interact = page.locator('#interact');
  await expect(interact).toBeVisible();
  await press(interact, tap);
  await expect(page.locator('.workshop-panel')).toBeVisible();
  await page.waitForTimeout(400);
  await finishRound(page, tap);
  await expect(page.locator('.workshop-fence')).toBeVisible();
  await page.waitForTimeout(300);
}

interface SideMeasure {
  side: number;
  hitPx: number;
  cx: number;
  cy: number;
  horizontal: boolean;
}

function measureSides(page: Page): Promise<SideMeasure[]> {
  return page.evaluate(() => {
    const svg = document.querySelector('.workshop-fence svg') as SVGSVGElement;
    const box = svg.getBoundingClientRect();
    const scale = Math.min(box.width / 300, box.height / 200);
    return [...svg.querySelectorAll<SVGGElement>('.ws-side[role="button"]')].map((g) => {
      const hit = g.querySelector('.ws-side__hit') as SVGLineElement;
      const r = hit.getBoundingClientRect();
      return {
        side: Number(g.dataset.side),
        hitPx: Number.parseFloat(getComputedStyle(hit).strokeWidth) * scale,
        cx: r.left + r.width / 2,
        cy: r.top + r.height / 2,
        horizontal: r.width >= r.height,
      };
    });
  });
}

test('workshop fence sides keep a 44px hit band on small frames', async ({ page }, testInfo) => {
  const tap = !!testInfo.project.use.hasTouch;
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.setViewportSize({ width: 375, height: 667 });
  await enterFence(page, tap);

  const thin: string[] = [];
  for (const [width, height] of [
    [375, 667],
    [740, 360],
  ] as const) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(300);
    await page.locator('.workshop-fence').scrollIntoViewIfNeeded();
    const sides = await measureSides(page);
    for (const s of sides) {
      if (s.hitPx < 44) thin.push(`side ${s.side} ${s.hitPx.toFixed(1)}px at ${width}x${height}`);
    }
  }

  // A tap 20 px off the top side's line (away from the garden) still walks that side.
  // Aim at the side's centre: shifting towards a corner lands inside the neighbouring
  // side's hit band too (the bands overlap at corners), and that side is drawn later.
  await page.setViewportSize({ width: 740, height: 360 });
  await page.waitForTimeout(300);
  await page.locator('.workshop-fence').scrollIntoViewIfNeeded();
  const sides = await measureSides(page);
  const top = sides.find((s) => s.horizontal) as SideMeasure;
  if (tap) await page.touchscreen.tap(top.cx, top.cy - 20);
  else await page.mouse.click(top.cx, top.cy - 20);
  await page.waitForTimeout(300);
  const walked = await page.locator('.workshop-fence').getAttribute('data-walked');
  expect(
    walked ? walked.split(',').map(Number) : [],
    'tap 20px off the line walks the top side',
  ).toContain(top.side);
  expect(thin, 'fence sides with a hit band under 44px').toEqual([]);
  expect(errors).toEqual([]);
});

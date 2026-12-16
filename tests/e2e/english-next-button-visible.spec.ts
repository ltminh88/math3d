// After answering, the Next button must be on screen without the child
// scrolling by hand: on small portrait phones the sentence-match board
// pushes it below the fold, so showing Next scrolls just enough to reveal
// it. Where Next is already visible (iPad size) nothing scrolls.
// Input taps at raw coordinates so Playwright's own scroll-into-view
// cannot mask the bug. The seeded run is moved into the real level layer
// with the look panel's asking classes, because the full-screen test
// frame is taller than the panel a phone actually gives the board.
import { type Locator, type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { bootForWorkbook } from './look-wb-number-pictures-helpers';
import { currentAnswer, feedback } from './look-wb-variants-helpers';
import { presser } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });

const STAGE = 12;
const SLOTS = [{ skillId: 'en-lwb-sentence-match', kind: 'match-pairs' }] as const;

/** Tap/click at the element's centre without scrolling it into view first. */
async function pressAt(page: Page, target: Locator, touch: boolean): Promise<void> {
  const box = await target.boundingBox();
  if (!box) throw new Error('target not laid out');
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  if (touch) await page.touchscreen.tap(x, y);
  else await page.mouse.click(x, y);
}

async function solveBoard(page: Page, touch: boolean): Promise<void> {
  const expected = await currentAnswer(page);
  if (expected?.kind !== 'match-pairs') throw new Error('no sentence-match answer');
  for (const pair of expected.pairs) {
    await pressAt(page, page.locator('.english-pair-word').filter({ hasText: pair.word }), touch);
    await pressAt(page, page.locator(`.english-pair-picture[aria-label="${pair.word}"]`), touch);
  }
  await expect(feedback(page)).toHaveText('Đúng rồi! Giỏi lắm.');
  await expect(page.locator('.english-next')).toBeVisible();
}

async function startBoard(
  page: Page,
  press: ReturnType<typeof presser>,
  size: { width: number; height: number },
): Promise<void> {
  await page.setViewportSize(size);
  await bootForWorkbook(page, press, STAGE);
  expect(await page.evaluate(() => window.__game?.enterLevel('look'))).toBe('entered');
  await expect(page.locator('.look-panel')).toBeVisible();
  await page.evaluate(
    ([slots, seed, stage]) => window.__game?.island.startWorkbookScript(slots, seed, stage),
    [SLOTS, 3, STAGE] as const,
  );
  await page.evaluate(() => {
    const layer = document.querySelector('.level-layer');
    const el = document.getElementById('english-test-run');
    if (!layer || !el) throw new Error('level layer or test run missing');
    for (const panel of layer.querySelectorAll('.look-panel')) {
      if (panel !== el) panel.remove();
    }
    el.className = 'look-panel glass english-panel--asking';
    el.style.cssText = 'z-index: 10000';
    layer.appendChild(el);
  });
  await expect(page.locator('.english-pair-columns--sentences')).toBeVisible();
}

/** The Next button's box relative to the viewport, once any scroll settles. */
async function nextBox(
  page: Page,
): Promise<{ top: number; bottom: number; height: number; runTop: number; runBottom: number }> {
  return page.locator('.english-next').evaluate((el) => {
    const rect = el.getBoundingClientRect();
    const run = document.querySelector('.english-run')?.getBoundingClientRect();
    return {
      top: rect.top,
      bottom: rect.bottom,
      height: window.innerHeight,
      runTop: run?.top ?? -1,
      runBottom: run?.bottom ?? -1,
    };
  });
}

for (const size of [
  { width: 375, height: 667 },
  { width: 360, height: 640 },
]) {
  test(`next button is on screen after answering at ${size.width}x${size.height}`, async ({
    page,
  }, info) => {
    test.skip(info.project.name !== 'mobile-pixel', 'phone portrait frames');
    const press = presser(info);
    await startBoard(page, press, size);
    await solveBoard(page, info.project.use.hasTouch === true);
    await expect
      .poll(
        async () => {
          const box = await nextBox(page);
          return (
            box.top >= 0 &&
            box.bottom <= box.height &&
            box.top >= box.runTop &&
            box.bottom <= box.runBottom
          );
        },
        { timeout: 5_000 },
      )
      .toBe(true);
  });
}

test('next button already visible at iPad size: nothing scrolls', async ({ page }, info) => {
  test.skip(info.project.name !== 'tablet-portrait', 'iPad portrait frame');
  const press = presser(info);
  await startBoard(page, press, { width: 820, height: 1180 });
  const scrollBefore = await page.evaluate(() => ({
    run: document.querySelector('.english-run')?.scrollTop ?? -1,
    panel: document.getElementById('english-test-run')?.scrollTop ?? -1,
    page: window.scrollY,
  }));
  // Count scroll commands directly: a smooth scroll that has started but
  // not yet moved would leave the scroll positions below unchanged.
  await page.evaluate(() => {
    const w = window as unknown as { __scrollIntoViewCalls: number };
    w.__scrollIntoViewCalls = 0;
    const original = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = function (...args: unknown[]) {
      w.__scrollIntoViewCalls += 1;
      return original.apply(this, args as [ScrollIntoViewOptions]);
    };
  });
  await solveBoard(page, info.project.use.hasTouch === true);
  expect(
    await page.evaluate(
      () => (window as unknown as { __scrollIntoViewCalls: number }).__scrollIntoViewCalls,
    ),
  ).toBe(0);
  const box = await nextBox(page);
  expect(box.top).toBeGreaterThanOrEqual(0);
  expect(box.bottom).toBeLessThanOrEqual(box.height);
  const scrollAfter = await page.evaluate(() => ({
    run: document.querySelector('.english-run')?.scrollTop ?? -1,
    panel: document.getElementById('english-test-run')?.scrollTop ?? -1,
    page: window.scrollY,
  }));
  expect(scrollAfter).toEqual(scrollBefore);
});

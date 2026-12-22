// The trace-letter pad in "Luyện tập hôm nay" must fit landscape phone
// frames whole: the child drags to trace, so an item area that scrolls
// turns the tracing swipe into a scroll and the pad, the feedback line
// or the hint/leave row sit below the first frame. Only the one skill
// is seeded, so the day plans exactly this item. Measured asking, after
// a failed drag with both hint rungs open, and answered, at the four
// landscape phone frames.
import { type Page, test } from '@playwright/test';
import {
  expect,
  SLOW_TEST_MS,
  waitDialogSettled,
  waitForStoreBoot,
} from './legacy-live-save-fixtures';
import { pinProfileUuid } from './pin-profile-uuid';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });

const FRAMES = [
  { width: 740, height: 360 },
  { width: 667, height: 375 },
  { width: 844, height: 390 },
  { width: 915, height: 412 },
] as const;
const HOME = FRAMES[3];

async function measure(page: Page) {
  return page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
    const content = document.getElementById('dialog-content') as HTMLElement;
    const frame = content.getBoundingClientRect();
    const buttons = [...content.querySelectorAll('button')].filter((b) => {
      const r = b.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    });
    const small = buttons.filter((b) => {
      const r = b.getBoundingClientRect();
      // A button carrying an emoji needs the taller floor.
      const floor = /\p{Extended_Pictographic}/u.test(b.textContent ?? '') ? 45 : 44;
      return r.width < floor || r.height < floor;
    }).length;
    const tinyText = [...content.querySelectorAll('p, span, button')]
      .filter((el) => (el.textContent ?? '').trim().length > 0)
      .filter((el) => {
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0 && Number.parseFloat(getComputedStyle(el).fontSize) < 13;
      }).length;
    const cut = [...content.querySelectorAll('.feedback, .daily-footer, .daily-next, .trace-pad')]
      .map((el) => el.getBoundingClientRect())
      .filter(
        (r) =>
          r.height > 0 &&
          (r.top < frame.top - 1 ||
            r.bottom > frame.bottom + 1 ||
            r.left < frame.left - 1 ||
            r.right > frame.right + 1),
      ).length;
    const steps = content.querySelector('.daily-steps') as HTMLElement | null;
    // The pinned close button floats over the content's top corner: no
    // button inside may slide under it, or a tap meant for that button
    // closes the dialog instead.
    const close = (document.getElementById('close-dialog') as HTMLElement).getBoundingClientRect();
    const underClose = buttons
      .map((b) => b.getBoundingClientRect())
      .filter(
        (r) =>
          r.left < close.right &&
          r.right > close.left &&
          r.top < close.bottom &&
          r.bottom > close.top,
      ).length;
    const pad = content.querySelector('.trace-pad') as HTMLElement;
    const svg = content.querySelector('.trace-pad__svg') as HTMLElement;
    // The start dots are 44 px touch targets: two of them overlapping
    // would make the lower one untappable.
    const dots = [...content.querySelectorAll('[data-trace-dot]')].map((d) =>
      d.getBoundingClientRect(),
    );
    let dotOverlap = 0;
    for (let i = 0; i < dots.length; i++) {
      for (let j = i + 1; j < dots.length; j++) {
        const a = dots[i];
        const b = dots[j];
        if (!a || !b) continue;
        if (a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top) {
          dotOverlap++;
        }
      }
    }
    return {
      padWidth: pad.getBoundingClientRect().width,
      dotOverlap,
      underClose,
      overflowY: content.scrollHeight - content.clientHeight,
      itemOverflowY:
        steps && /auto|scroll/.test(getComputedStyle(steps).overflowY)
          ? steps.scrollHeight - steps.clientHeight
          : 0,
      small,
      tinyText,
      cut,
      padTouchAction: getComputedStyle(pad).touchAction,
      svgTouchAction: getComputedStyle(svg).touchAction,
    };
  });
}

async function checkFrames(page: Page, state: string, failures: string[]): Promise<void> {
  for (const frame of FRAMES) {
    await page.setViewportSize(frame);
    const m = await measure(page);
    const at = `${state} ${frame.width}x${frame.height}`;
    if (m.overflowY > 1) failures.push(`${at}: dialog scrolls ${m.overflowY} px`);
    if (m.itemOverflowY > 1) failures.push(`${at}: item area scrolls ${m.itemOverflowY} px`);
    if (m.small > 0) failures.push(`${at}: ${m.small} buttons under their floor`);
    if (m.tinyText > 0) failures.push(`${at}: ${m.tinyText} texts under 13 px`);
    if (m.cut > 0) failures.push(`${at}: pad, feedback, footer or next cut off`);
    if (m.underClose > 0) failures.push(`${at}: ${m.underClose} buttons under the close button`);
    // The pad keeps its 280 px floor on phones: the tracing tolerance
    // is a fixed share of the pad, so a smaller pad is a harder trace.
    if (m.padWidth < 280) failures.push(`${at}: trace pad ${Math.round(m.padWidth)} px < 280`);
    if (m.dotOverlap > 0) failures.push(`${at}: ${m.dotOverlap} start dots overlap`);
    if (m.padTouchAction !== 'none' || m.svgTouchAction !== 'none') {
      failures.push(`${at}: tracing swipe can scroll (touch-action ${m.padTouchAction})`);
    }
  }
  await page.setViewportSize(HOME);
}

/** One failed drag in the pad corner farthest from every start dot. */
async function dragOneMiss(page: Page): Promise<void> {
  await page.locator('.trace-pad').scrollIntoViewIfNeeded();
  const box = await page.locator('.trace-pad__svg').boundingBox();
  if (!box) throw new Error('no trace svg box');
  const dots = await page.locator('[data-trace-dot]').evaluateAll((els) =>
    els.map((el) => {
      const r = el.getBoundingClientRect();
      return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
    }),
  );
  const corners = [
    { x: box.x + 4, y: box.y + 4 },
    { x: box.x + box.width - 4, y: box.y + 4 },
    { x: box.x + 4, y: box.y + box.height - 4 },
    { x: box.x + box.width - 4, y: box.y + box.height - 4 },
  ];
  // Before the fix the pad hangs below the frame: only corners the
  // child could actually touch count.
  const viewport = page.viewportSize() as { width: number; height: number };
  const touchable = corners.filter(
    (c) => c.x >= 0 && c.x < viewport.width && c.y >= 0 && c.y < viewport.height,
  );
  const farthest = (touchable.length > 0 ? touchable : corners).reduce((best, c) => {
    const d = Math.min(...dots.map((p) => Math.hypot(p.x - c.x, p.y - c.y)));
    const bd = Math.min(...dots.map((p) => Math.hypot(p.x - best.x, p.y - best.y)));
    return d > bd ? c : best;
  });
  await page.mouse.move(farthest.x, farthest.y);
  await page.mouse.down();
  await page.mouse.move(farthest.x + 12, farthest.y + 12);
  await page.mouse.up();
}

/** Completes the letter by tapping its dots (open after a miss or hint). */
async function tapTraceDots(page: Page): Promise<void> {
  const count = await page.locator('[data-trace-dot]').count();
  expect(count).toBeGreaterThanOrEqual(1);
  for (let i = 0; i < count; i++) {
    let done = false;
    for (let attempt = 0; attempt < 3 && !done; attempt++) {
      await expect(page.locator(`[data-trace-dot="${i}"]`)).toBeEnabled({ timeout: 15000 });
      await page.locator(`[data-trace-dot="${i}"]`).tap();
      try {
        if (i + 1 < count) {
          await expect(page.locator(`[data-trace-dot="${i + 1}"]`)).toBeEnabled({
            timeout: 8000,
          });
        } else {
          await expect(page.locator('.daily-next')).toBeVisible({ timeout: 8000 });
        }
        done = true;
      } catch {
        // Swallowed (demo still playing) — tap again.
      }
    }
    expect(done).toBe(true);
  }
}

test('the trace pad fits landscape phone frames in daily practice', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile-pixel', 'frames are resized inside the test');
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  // The day seed mixes in the profile id and the date, so pin both: the
  // same letter deals on every run.
  await page.addInitScript((startMs) => {
    Date.now = () => startMs;
  }, new Date(2026, 11, 22, 8, 0, 0).getTime());
  await pinProfileUuid(page, '00000000-0000-4000-8000-000000000924');
  await page.setViewportSize(HOME);
  await page.goto('/');
  await waitForStoreBoot(page, { timeout: 120_000 });
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').tap();
  await expect(page.locator('body')).toHaveClass(/playing/);
  await page.evaluate(() => window.__game?.seedStageProgress('field', [1]));
  await page.evaluate(() => window.__game?.seedProgress({ bridgeComplete: true }));
  await page.evaluate(() => window.__game?.seedFactStats({ 'sk:en-trace-lower': { box: 5 } }));
  await page.locator('#open-daily').tap();
  await expect(page.locator('#dialog')).toHaveAttribute('open', '');
  await waitDialogSettled(page);
  await expect(page.locator('.english-widget[data-kind="trace-letter"]')).toBeVisible();
  const expected = await page.evaluate(() => window.__game?.island.currentAnswer());
  if (expected?.kind !== 'trace-letter') throw new Error('expected the trace item');

  const failures: string[] = [];
  await checkFrames(page, 'asking', failures);

  // A failed drag at the shortest frame must not scroll the dialog or
  // the item area: the tracing swipe stays on the pad.
  await page.setViewportSize(FRAMES[0]);
  await page.locator('.trace-pad').scrollIntoViewIfNeeded();
  const scrollBefore = await page.evaluate(() => {
    const content = document.getElementById('dialog-content') as HTMLElement;
    const steps = content.querySelector('.daily-steps') as HTMLElement | null;
    return { content: content.scrollTop, steps: steps?.scrollTop ?? 0 };
  });
  await dragOneMiss(page);
  const scrollAfter = await page.evaluate(() => {
    const content = document.getElementById('dialog-content') as HTMLElement;
    const steps = content.querySelector('.daily-steps') as HTMLElement | null;
    return { content: content.scrollTop, steps: steps?.scrollTop ?? 0 };
  });
  if (scrollAfter.content !== scrollBefore.content || scrollAfter.steps !== scrollBefore.steps) {
    failures.push(
      `swipe 740x360: tracing drag scrolled dialog ${scrollBefore.content}->${scrollAfter.content}, item ${scrollBefore.steps}->${scrollAfter.steps}`,
    );
  }
  await page.setViewportSize(HOME);
  // A trace miss pulses the start dot rather than filling the feedback
  // line; opening both hint rungs is what adds the hint text and demo.
  await page.locator('.daily-hint').tap();
  await page.locator('.daily-hint').tap();
  // The rung-2 demo runs 900 ms; measure after it settles.
  await page.waitForTimeout(1500);
  await checkFrames(page, 'wrong+hint', failures);

  await tapTraceDots(page);
  await expect(page.locator('.daily-next')).toBeVisible();
  await checkFrames(page, 'answered', failures);

  expect(errors).toEqual([]);
  expect(failures).toEqual([]);
});

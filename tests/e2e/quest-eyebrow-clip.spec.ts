// The quest card heading line grew to a readable 13 px, but on a narrow
// phone frame it no longer fits beside the fold arrow and its last words
// were cut off. The whole line must read on phone, phone landscape and
// tablet frames, folded or open, with the fold button still a full touch
// target, the folded progress line still shown, and the left column clear
// of the joystick.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitForStoreBoot } from './legacy-live-save-fixtures';

// The frames are phones and a tablet: touch chrome (joystick shown).
test.use({ locale: 'vi-VN', hasTouch: true, isMobile: true });
test.describe.configure({ timeout: SLOW_TEST_MS });

const FRAMES = [
  { width: 412, height: 839 },
  { width: 360, height: 740 },
  { width: 740, height: 360 },
  { width: 1194, height: 834 },
] as const;

async function measure(page: Page, at: string, state: string): Promise<string[]> {
  const problems = await page.evaluate(async () => {
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
    const out: string[] = [];
    const eyebrow = document.querySelector('#quest-toggle .eyebrow') as HTMLElement;
    const toggle = document.getElementById('quest-toggle') as HTMLElement;
    const chevron = toggle.querySelector('.chevron') as HTMLElement;
    const style = getComputedStyle(eyebrow);
    if (eyebrow.scrollWidth > eyebrow.clientWidth + 1) {
      out.push(
        `eyebrow cut: scrollWidth ${eyebrow.scrollWidth} > clientWidth ${eyebrow.clientWidth}`,
      );
    }
    if (style.textOverflow === 'ellipsis' && eyebrow.scrollWidth > eyebrow.clientWidth + 1) {
      out.push('eyebrow hides words behind an ellipsis');
    }
    const size = Number.parseFloat(style.fontSize);
    if (size < 13) out.push(`eyebrow is ${size}px`);
    const head = toggle.getBoundingClientRect();
    if (head.height < 44) out.push(`fold button is ${Math.round(head.height)}px tall`);
    const line = eyebrow.getBoundingClientRect();
    const arrow = chevron.getBoundingClientRect();
    if (line.right > arrow.left + 1) {
      out.push(`eyebrow runs under the fold arrow by ${Math.round(line.right - arrow.left)}px`);
    }
    // The taller heading must not push the left column over the joystick:
    // its centre has to stay the stick's, or the child presses a button
    // instead of walking.
    const joy = document.querySelector('#joystick')?.getBoundingClientRect();
    const column = document.querySelector('.hud-left')?.getBoundingClientRect();
    if (
      joy &&
      column &&
      joy.height > 0 &&
      innerWidth >= 701 &&
      innerHeight >= 621 &&
      column.bottom > joy.top + 1
    ) {
      out.push(
        `HUD column bottom ${Math.round(column.bottom)} covers joystick top ${Math.round(joy.top)}`,
      );
    }
    return out;
  });
  return problems.map((p) => `${at} ${state}: ${p}`);
}

test('quest heading line reads whole on phone and tablet frames', async ({ page }) => {
  await page.setViewportSize(FRAMES[0]);
  await page.goto('/');
  await waitForStoreBoot(page, { timeout: 120_000 });
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').click();
  await expect(page.locator('body')).toHaveClass(/playing/);
  await page.evaluate(() => window.__game?.settleCamera());

  const card = page.locator('#quest-card');
  const problems: string[] = [];
  for (const frame of FRAMES) {
    const at = `${frame.width}x${frame.height}`;
    await page.setViewportSize(frame);
    await page.evaluate(() => window.__game?.settleCamera());
    // Open first, then folded: the heading line shows in both states.
    if (((await card.getAttribute('class')) ?? '').includes('collapsed')) {
      await page.locator('#quest-toggle').click();
    }
    await expect(card).not.toHaveClass(/collapsed/);
    problems.push(...(await measure(page, at, 'open')));
    await page.locator('#quest-toggle').click();
    await expect(card).toHaveClass(/collapsed/);
    problems.push(...(await measure(page, at, 'folded')));
    if (frame.width <= 700) {
      // Folded on a phone, the progress line (the child's next step) stays.
      await expect(page.locator('#quest-progress')).toBeVisible();
    }
  }

  expect(problems, 'quest heading problems').toEqual([]);
});

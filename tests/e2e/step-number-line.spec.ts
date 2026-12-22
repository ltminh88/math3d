// The step number ("1.") sits on the same line as the step question in a
// level panel, as it does in the practice box, instead of on its own line.
// Once the step is done its answer follows the question: apart from it, and
// with its tick on the same line.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitForStoreBoot } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });

const LEVELS_BEFORE = {
  workshop: ['field', 'forest', 'city', 'tower', 'garden', 'valley'],
  garden: ['field', 'forest', 'city', 'tower'],
};

async function enter(page: Page, region: keyof typeof LEVELS_BEFORE): Promise<void> {
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').click();
  await expect(page.locator('body')).toHaveClass(/playing/);
  await page.evaluate(
    (completedLevels) => window.__game?.seedProgress({ bridgeComplete: true, completedLevels }),
    LEVELS_BEFORE[region],
  );
  await page.evaluate((r) => window.__game?.teleportToGate(r), region);
  const interact = page.locator('#interact');
  await expect(interact).toBeVisible();
  await interact.click();
  await expect(page.locator(`.${region}-panel`)).toBeVisible();
  await page.waitForTimeout(400);
}

test('step number shares the question line in the workshop panel', async ({ page }) => {
  for (const [width, height] of [
    [375, 667],
    [360, 740],
    [412, 839],
  ] as const) {
    await page.setViewportSize({ width, height });
    await enter(page, 'workshop');
    const m = await page.evaluate(() => {
      const step = document.querySelector('.workshop-panel .kit-step') as HTMLElement;
      const prompt = step.querySelector('.kit-step__prompt') as HTMLElement;
      const range = document.createRange();
      range.selectNodeContents(prompt);
      const text = range.getClientRects()[0] as DOMRect;
      return {
        stepTop: step.getBoundingClientRect().top,
        promptTop: prompt.getBoundingClientRect().top,
        textTop: text.top,
        textLeft: text.left,
        stepLeft: step.getBoundingClientRect().left,
        fontSize: Number.parseFloat(getComputedStyle(prompt).fontSize),
        prompt: prompt.textContent,
      };
    });
    const label = `${width}x${height} ${JSON.stringify(m)}`;
    expect(m.textTop - m.stepTop, `${label}: question below its number`).toBeLessThanOrEqual(2);
    expect(m.textLeft, `${label}: question starts after the number`).toBeGreaterThan(m.stepLeft);
    expect(m.fontSize, `${label}: question size`).toBe(16);
  }
});

/** Answers the garden's first step right; false when it is neither a number nor a choice. */
async function finishGardenStep(page: Page): Promise<boolean> {
  const state = await page.evaluate(() => window.__garden?.state());
  const step = page.locator('.garden-panel .kit-step:last-child');
  if (state?.step === 'number') {
    for (const digit of String(state.expected))
      await step.getByRole('button', { name: digit, exact: true }).click();
    await step.getByRole('button', { name: 'Xong' }).click();
    return true;
  }
  if (state?.step !== 'choice') return false;
  await step
    .locator('.kit-choices button')
    .nth(state.choices.indexOf(String(state.expected)))
    .click();
  return true;
}

test('a finished step keeps its answer apart from the question and in one piece', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 667 });
  // The garden's rounds are drawn at random: come back until it opens on a number or a choice.
  for (let visit = 0; visit < 8; visit++) {
    await enter(page, 'garden');
    if (await finishGardenStep(page)) break;
  }
  const done = page.locator('.garden-panel .kit-step--done');
  await expect(done).not.toHaveCount(0);
  for (const width of [375, 360, 340, 320, 412]) {
    await page.setViewportSize({ width, height: 667 });
    await page.waitForTimeout(150);
    const m = await done.first().evaluate((step) => {
      const rects = (node: Node, from: number, to: number) => {
        const range = document.createRange();
        range.setStart(node, from);
        range.setEnd(node, to);
        return [...range.getClientRects()].filter((r) => r.width > 0);
      };
      const question = step.querySelector('.kit-step__prompt')?.firstChild as Text;
      const answer = step.querySelector('.kit-step__answer')?.firstChild as Text;
      const end = rects(question, 0, question.length).at(-1) as DOMRect;
      const [tick] = rects(answer, 0, 1) as [DOMRect];
      const [value] = rects(answer, 2, 3) as [DOMRect];
      const middle = (r: DOMRect) => (r.top + r.bottom) / 2;
      return {
        text: step.textContent,
        gap: Math.abs(middle(end) - middle(tick)) < 8 ? tick.left - end.right : null,
        tickToValue: Math.abs(middle(tick) - middle(value)),
      };
    });
    const label = `${width}: ${JSON.stringify(m)}`;
    if (m.gap !== null) expect(m.gap, `${label}: gap before the tick`).toBeGreaterThanOrEqual(6);
    expect(m.tickToValue, `${label}: tick and answer on one line`).toBeLessThan(8);
  }
});

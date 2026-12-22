// The reasoning challenge that ends a run, on phones held sideways and upright: the story, the
// step being answered, the hints, the feedback and the way on are all on screen at once, and the
// panel stays clear of the level's own buttons. It used to be a narrow side panel that scrolled
// up to 338 px, with the next button under its lower edge once the challenge was solved.
import { type Locator, type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import {
  answerChallengeStep,
  type ChallengeStep,
  openChallengeRound,
  typeOnPad,
} from './open-challenge-round';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS * 3 });

/** `side` is what a notch takes from the left and the right when the phone is held sideways. */
const FRAMES = [
  { width: 667, height: 375, side: 0 },
  { width: 740, height: 360, side: 0 },
  { width: 844, height: 390, side: 0 },
  { width: 852, height: 393, side: 59 },
  { width: 360, height: 640, side: 0 },
  { width: 375, height: 667, side: 0 },
  { width: 390, height: 844, side: 0 },
] as const;

/** Draws the same question on every run, so a failure can be looked at again. */
async function pinDraws(page: Page): Promise<void> {
  await page.addInitScript(() => {
    let state = 8;
    Math.random = () => {
      state = (state + 0x6d2b79f5) >>> 0;
      let t = state;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  });
}

/** What a child could not see or press right now, in words; empty when all is well. */
async function problemsOnScreen(page: Page, side: number): Promise<string[]> {
  return page.evaluate((notch) => {
    const problems: string[] = [];
    const panel = document.querySelector('.reasoning-round') as HTMLElement;
    const box = panel.getBoundingClientRect();
    if (box.left < notch || box.right > innerWidth - notch) problems.push('under the notch');
    const scroll = panel.scrollHeight - panel.clientHeight;
    if (scroll > 1) problems.push(`scrolls ${scroll}px`);
    const name = (el: Element) => (el.textContent ?? '').trim().slice(0, 24) || el.className;
    for (const el of document.querySelectorAll(
      '.level-leave, .level-zoom button, .tower-guide, .field-speech',
    )) {
      const r = el.getBoundingClientRect();
      if (r.width === 0) continue;
      const apart =
        r.right <= box.left || r.left >= box.right || r.bottom <= box.top || r.top >= box.bottom;
      if (!apart) problems.push(`covers "${name(el)}"`);
    }
    for (const el of panel.querySelectorAll<HTMLElement>('p, h2, li, button, .hint-area')) {
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      if (r.left < box.left || r.right > box.right || r.top < box.top || r.bottom > box.bottom)
        problems.push(`"${name(el)}" sticks out`);
      if (Number.parseFloat(getComputedStyle(el).fontSize) < 13)
        problems.push(`"${name(el)}" under 13px`);
      if (el.tagName !== 'BUTTON') continue;
      if (r.width < 44 || r.height < 44)
        problems.push(`"${name(el)}" ${Math.round(r.width)}x${Math.round(r.height)}`);
      if (el.scrollWidth > el.clientWidth + 1) problems.push(`"${name(el)}" cut`);
    }
    return problems;
  }, side);
}

async function expectAllOnScreen(page: Page, state: string): Promise<void> {
  const story = await page.locator('.reasoning-round .kit-step-card__story').innerText();
  const cdp = await page.context().newCDPSession(page);
  for (const { width, height, side } of FRAMES) {
    await page.setViewportSize({ width, height });
    await cdp.send('Emulation.setSafeAreaInsetsOverride', {
      insets: { left: side, right: side, bottom: side ? 21 : 0 },
    });
    await expect
      .poll(() => problemsOnScreen(page, side), {
        message: `${state} at ${width}x${height}: ${story}`,
        timeout: 5000,
      })
      .toEqual([]);
  }
  await cdp.detach();
}

/** Answers wrongly, whatever the question asks for: a number, one choice, several or a verdict. */
async function answerWrong(row: Locator, step: ChallengeStep): Promise<void> {
  if (step.kind === 'number') await typeOnPad(row.locator('.kit-pad'), step.answer + 1);
  else if (step.kind === 'verdict') await row.locator(`[data-verdict="${!step.answer}"]`).click();
  else if (step.kind === 'choice')
    await row.locator('.kit-choices button').filter({ hasNotText: step.label }).first().click();
  else {
    const others = step.ids.map((id) => `:not([data-choice="${id}"])`).join('');
    await row.locator(`[data-choice]${others}`).first().click();
    await row.locator('.kit-multi__done').click();
  }
}

for (const region of ['tower', 'field'] as const)
  test(`${region}: the whole challenge stays on screen on phones`, async ({ page }, info) => {
    test.skip(info.project.name !== 'mobile-pixel', 'the frames are set by the test itself');
    await pinDraws(page);
    const steps = await openChallengeRound(page, region);
    const round = page.locator('.reasoning-round');
    // The longest label this button carries, the English one, has to stay clear of the panel too.
    await page.locator('.level-leave span').evaluate((label) => {
      label.textContent = 'Back to the world';
    });
    await expectAllOnScreen(page, 'asking');

    const hint = round.locator('.reasoning-round__hint');
    while (await hint.isEnabled()) await hint.click();
    await expectAllOnScreen(page, 'with a hint');

    for (const [i, step] of steps.entries()) {
      const row = round.locator('.kit-step').nth(i);
      if (i === steps.length - 1) {
        if (await hint.isEnabled()) await hint.click();
        await answerWrong(row, step);
        await expect(round.locator('.feedback')).toHaveClass(/gentle/);
        await expectAllOnScreen(page, 'hint and wrong answer on the last step');
      }
      await answerChallengeStep(row, step);
    }
    await expect(round.locator('.reasoning-round__next')).toBeVisible();
    await expectAllOnScreen(page, 'solved');
  });

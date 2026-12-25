// The challenge that ends a run, on the lowest phones held sideways: under Safari's bars, beside a
// notch, and on the narrowest Android phones. Its panel is wider than the level's own, so a rule
// that moves VLM's card or the zoom buttons for the level can put them under the challenge, under
// each other or beside the notch. (Taller frames: challenge-round-fits-phones.spec.ts.)
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { answerChallengeStep, openChallengeRound, typeOnPad } from './open-challenge-round';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS * 3 });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'it sets the frames itself');
});

/** `side` and `below` are what the notch and the home indicator take. */
const FRAMES = [
  { width: 568, height: 320, side: 0, below: 0 },
  { width: 640, height: 360, side: 0, below: 0 },
  { width: 667, height: 331, side: 0, below: 0 },
  { width: 693, height: 320, side: 49, below: 17 },
  { width: 812, height: 325, side: 50, below: 21 },
  { width: 874, height: 352, side: 62, below: 21 },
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
function faultsInPage({ side, below }: { side: number; below: number }): string[] {
  const faults: string[] = [];
  const panel = document.querySelector('.reasoning-round') as HTMLElement;
  const box = panel.getBoundingClientRect();
  if (box.left < side || box.right > innerWidth - side) faults.push('under the notch');
  if (box.bottom > innerHeight - below) faults.push('in the strip of the home indicator');
  if (panel.scrollHeight - panel.clientHeight > 1)
    faults.push(`scrolls ${panel.scrollHeight - panel.clientHeight}px`);
  const name = (el: Element) => (el.textContent ?? '').trim().slice(0, 24) || el.className;
  const cards = [
    ...document.querySelectorAll(
      '.level-leave, .level-zoom button, .tower-guide, .field-speech, .tower-progress',
    ),
  ].filter((card) => card.getBoundingClientRect().width > 0);
  for (const [i, card] of cards.entries()) {
    const r = card.getBoundingClientRect();
    if (r.left < side || r.right > innerWidth - side) faults.push(`"${name(card)}" by the notch`);
    if (r.top < 0 || r.bottom > innerHeight) faults.push(`"${name(card)}" off the screen`);
    for (const other of [panel, ...cards.slice(i + 1)]) {
      const o = other.getBoundingClientRect();
      const across = Math.min(r.right, o.right) - Math.max(r.left, o.left);
      const down = Math.min(r.bottom, o.bottom) - Math.max(r.top, o.top);
      if (across > 0.5 && down > 0.5)
        faults.push(`"${name(card)}" on "${other === panel ? 'the panel' : name(other)}"`);
    }
  }
  for (const button of panel.querySelectorAll('button')) {
    const r = button.getBoundingClientRect();
    if (r.width === 0) continue;
    if (Math.min(r.width, r.height) < 43.5)
      faults.push(`"${name(button)}" ${Math.round(r.width)}x${Math.round(r.height)}`);
    if (r.right > box.right || r.bottom > box.bottom) faults.push(`"${name(button)}" sticks out`);
  }
  return faults;
}

/** The way out and VLM's card in English, where they carry the most words. */
const ENGLISH = {
  '.level-leave span': 'Back to the world',
  '.field-speech p': 'The last patch is the farmer’s puzzle. You know your tables, have a go!',
};

for (const region of ['field', 'tower'] as const)
  test(`${region}: the whole challenge stays on screen on low phones`, async ({ page }) => {
    await pinDraws(page);
    const steps = await openChallengeRound(page, region);
    const cdp = await page.context().newCDPSession(page);
    const wrong: string[] = [];
    const look = async (state: string) => {
      for (const { width, height, side, below } of FRAMES) {
        await page.setViewportSize({ width, height });
        await cdp.send('Emulation.setSafeAreaInsetsOverride', {
          insets: { left: side, right: side, bottom: below },
        });
        // The panel and the card move to their new places with a short transition.
        await page.waitForTimeout(300);
        const faults = await page.evaluate(faultsInPage, { side, below });
        // On the first iPhone SE the panel may scroll, but only once every hint is open.
        const known = width === 568 && state.includes('every hint') ? 'scrolls' : 'none';
        for (const fault of faults)
          if (!fault.startsWith(known)) wrong.push(`${state} at ${width}x${height}: ${fault}`);
      }
    };
    await look('in Vietnamese');
    await page.evaluate((words) => {
      for (const [place, text] of Object.entries(words))
        for (const el of document.querySelectorAll(place)) el.textContent = text;
    }, ENGLISH);

    const round = page.locator('.reasoning-round');
    const hint = round.locator('.reasoning-round__hint');
    for (const [i, step] of steps.entries()) {
      const row = round.locator('.kit-step').nth(i);
      await look(`step ${i + 1} asking`);
      if (i === steps.length - 1) {
        while (await hint.isEnabled()) await hint.click();
        if (step.kind === 'number') await typeOnPad(row.locator('.kit-pad'), step.answer + 1);
        await look(`step ${i + 1} with every hint, answered wrong`);
      }
      await answerChallengeStep(row, step);
    }
    await expect(round.locator('.reasoning-round__next')).toBeVisible();
    await look('solved');
    expect(wrong).toEqual([]);
  });

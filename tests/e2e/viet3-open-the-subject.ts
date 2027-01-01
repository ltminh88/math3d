// Grade-3 Vietnamese in a browser test: its written stages are opened for the test, and the older
// child goes in as at home, by the door on the start screen and the cards of the stages.
import type { Page } from '@playwright/test';
import { expect } from './legacy-live-save-fixtures';
import { GRADE3_NAME, openAs, type Press } from './two-profiles-stand-in';

export type Language = 'vi' | 'en';

/** The same draws on every opening: which texts a run takes, and the order of the answers. */
function pinDraws(seed: number): void {
  let state = seed;
  Math.random = () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export async function openViet3(page: Page, press: Press, language: Language): Promise<void> {
  await page.addInitScript((lang) => {
    Object.assign(globalThis, { __VIET3_READY__: true });
    localStorage.setItem('math3d.settings', JSON.stringify({ lang }));
  }, language);
  await page.addInitScript(pinDraws, 8);
  await openAs(page, GRADE3_NAME);
  await press(page.locator('#play-viet3'));
  await expect(page.locator('#english-home')).toHaveAttribute('data-subject', 'viet3');
}

export async function enterStage(page: Page, press: Press, stage: number): Promise<void> {
  await press(page.locator(`#english-home .english-home-card[data-stage="${stage}"]`));
  await expect(
    page.locator('.viet3-panel .kit-step, .viet1-panel .kit-step').first(),
  ).toBeVisible();
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
}

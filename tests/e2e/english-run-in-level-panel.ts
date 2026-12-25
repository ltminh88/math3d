// Specs that look at one English question as a child sees it: a scripted run of that question,
// standing where a level's own run stands.
import type { Page } from '@playwright/test';
import type { EnglishScriptSlot } from '../../src/english/english-types';
import { expect } from './legacy-live-save-fixtures';
import { bootForWorkbook } from './look-wb-number-pictures-helpers';
import type { Press } from './two-profiles-stand-in';

/** Starts the game with `stages` workbook stages behind the child and enters the LOOK level. */
export async function enterLookLevel(page: Page, press: Press, stages: number): Promise<void> {
  await bootForWorkbook(page, press, stages);
  expect(await page.evaluate(() => window.__game?.enterLevel('look'))).toBe('entered');
  await expect(page.locator('.look-panel')).toBeVisible();
}

/** Asks `slots` in the level's panel, at a content stage of the workbook. */
export async function askInLevelPanel(
  page: Page,
  slots: readonly EnglishScriptSlot[],
  stage: number,
): Promise<void> {
  await page.evaluate(
    ([asked, seed, st]) => window.__game?.island.startWorkbookScript(asked, seed, st),
    [slots, 7, stage] as const,
  );
  await page.evaluate(() => {
    const layer = document.querySelector('.level-layer');
    const el = document.getElementById('english-test-run');
    if (!layer || !el) throw new Error('level layer or test run missing');
    for (const panel of layer.querySelectorAll('.look-panel')) if (panel !== el) panel.remove();
    el.className = 'look-panel glass english-panel--asking';
    el.style.cssText = 'z-index: 10000';
    layer.appendChild(el);
  });
}

/** Draws the same questions, orders and hints on every run, so a failure can be looked at again. */
export async function pinDraws(page: Page): Promise<void> {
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

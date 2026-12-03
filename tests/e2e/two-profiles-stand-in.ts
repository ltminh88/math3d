// Two child profiles in e2e: stand-in names only (src/store/roster-identities.ts), never a
// real name in a test file or its traces. `openAs` boots the game and picks one child.
import type { Locator, Page, TestInfo } from '@playwright/test';
import { expect, pickProfile, waitForStoreBoot } from './legacy-live-save-fixtures';

export const GRADE3_NAME = 'Anh Thử';
export const GRADE1_NAME = 'Em Thử';

export async function useStandInNames(page: Page): Promise<void> {
  await page.addInitScript(
    (names) => {
      (globalThis as { __ROSTER_NICKNAMES__?: unknown }).__ROSTER_NICKNAMES__ = names;
    },
    { grade3: GRADE3_NAME, grade1: GRADE1_NAME },
  );
}

export type Press = (target: Locator) => Promise<void>;

export function presser(info: TestInfo): Press {
  return info.project.use.hasTouch === true ? (t) => t.tap() : (t) => t.click();
}

/** Boots the game (stand-in names must already be installed) and picks the named child. */
export async function openAs(page: Page, name: string): Promise<void> {
  await page.goto('/');
  await waitForStoreBoot(page, { keepPicker: true, timeout: 120_000 });
  await page.waitForFunction(() => '__game' in window);
  await pickProfile(page, name);
}

/** The grade-1 child lands on the CEC English home, never the welcome menu. */
export async function expectEnglishHomeOnly(page: Page): Promise<void> {
  await expect(page.locator('#english-home')).toBeVisible();
  await expect(page.locator('#welcome')).toBeHidden();
  await expect(page.locator('#hud')).toBeHidden();
  await expect(page.locator('#english-home-menu')).toBeHidden();
  await expect(page.locator('.english-home-locked-note')).toBeVisible();
}

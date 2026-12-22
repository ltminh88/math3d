// Getting a browser test into a fact-family round of the tower or the forest: the save it
// starts from, the way in, and the number pad.
import type { Page } from '@playwright/test';
import { expect, waitForStoreBoot } from './legacy-live-save-fixtures';

export type FamilyRegion = 'tower' | 'forest';
type FactRecord = Record<string, { box: number }>;

const LEVELS_BEFORE: Record<FamilyRegion, string[]> = {
  tower: ['field', 'forest', 'city'],
  forest: ['field'],
};

/** Every tower fact well known but four with ten: weak facts come first, so floor 3 asks one. */
function towerRecord(): FactRecord {
  const record: FactRecord = {};
  for (let table = 2; table <= 9; table++)
    for (let by = 1; by <= 10; by++) {
      record[`mul:${Math.min(table, by)}x${Math.max(table, by)}`] = { box: 5 };
      record[`div:${table * by}/${table}`] = { box: 5 };
    }
  for (const table of [6, 7, 8, 9]) record[`mul:${table}x10`] = { box: 1 };
  return record;
}

/** Piles over 20 fruit are asked as families, so three weak ones make every forest round one. */
const FOREST_RECORD: FactRecord = {
  'div:30/3': { box: 1 },
  'div:40/4': { box: 1 },
  'div:50/5': { box: 1 },
};

/** Types a number on the level's own pad and presses its done key. */
export async function typeAnswer(page: Page, region: FamilyRegion, value: number): Promise<void> {
  const pad = page.locator(`.${region}-panel .kit-pad`);
  for (const digit of String(value))
    await pad.getByRole('button', { name: digit, exact: true }).click();
  await pad.getByRole('button', { name: 'Xong' }).click();
}

/** Answers the tower's floors until the one that shows a fact family. */
async function climbToFamily(page: Page): Promise<void> {
  for (let guard = 0; guard < 12; guard++) {
    const s = await page.evaluate(() => window.__tower?.state());
    if (!s || s.done || s.format === 'family') return;
    if (s.step === 'number') await typeAnswer(page, 'tower', s.expected as number);
    else if (s.step === 'choice')
      await page
        .locator('.tower-answers .answer')
        .nth(s.choices.indexOf(s.expected as number))
        .click();
    else if (s.step === 'verdict')
      await page
        .locator('.tower-answers .answer')
        .nth(s.expected ? 0 : 1)
        .click();
    else await page.locator('.tower-next').click();
  }
}

/** What the four blanks of the family on screen take, in order. */
async function familyBlanks(page: Page, region: FamilyRegion): Promise<number[]> {
  const house = page.locator(`.${region}-house b`);
  await expect(house).toHaveCount(3);
  const [a, b, product] = (await house.allTextContents()).map(Number) as [number, number, number];
  expect([a, b], 'the family under test has a ten').toContain(10);
  return [product, product, b, a];
}

/** Answers forest rounds until 50 : 5, whose hint draws the most groups. */
async function walkToFifty(page: Page): Promise<void> {
  for (let round = 0; round < 5; round++) {
    const blanks = await familyBlanks(page, 'forest');
    if (blanks[0] === 50) return;
    for (const blank of blanks) await typeAnswer(page, 'forest', blank);
    await page.locator('.forest-next').click();
  }
}

/** Opens the level on a family with ten and returns what its four blanks take, in order. */
export async function openFamilyWithTen(page: Page, region: FamilyRegion): Promise<number[]> {
  await page.setViewportSize({ width: 740, height: 360 });
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').click();
  await expect(page.locator('body')).toHaveClass(/playing/);
  await page.evaluate(
    (completedLevels) => window.__game?.seedProgress({ bridgeComplete: true, completedLevels }),
    LEVELS_BEFORE[region],
  );
  await page.evaluate(
    (record) => window.__game?.seedFactStats(record),
    region === 'tower' ? towerRecord() : FOREST_RECORD,
  );
  await page.evaluate((r) => window.__game?.teleportToGate(r), region);
  await page.locator('#interact').click();
  await expect(page.locator(`.${region}-panel`)).toBeVisible();
  if (region === 'tower') await climbToFamily(page);
  else await walkToFifty(page);
  return familyBlanks(page, region);
}

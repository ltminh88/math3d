// A fact family with ten (10 × 7 = 70, 70 : 10 = 7) on a phone held sideways: each of the four
// sums stays on one line, in the tower and in the forest, and the solved panel does not scroll.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitForStoreBoot } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });

const FRAMES: ReadonlyArray<readonly [number, number]> = [
  [667, 375],
  [740, 360],
  [812, 375],
  [844, 390],
  [915, 412],
];
const MIN_SUM_FONT_PX = 16;

type Region = 'tower' | 'forest';
const LEVELS_BEFORE: Record<Region, string[]> = {
  tower: ['field', 'forest', 'city'],
  forest: ['field'],
};
/** Every tower fact well known but four with ten: weak facts come first, so floor 3 asks one. */
function towerRecord(): Record<string, { box: number }> {
  const record: Record<string, { box: number }> = {};
  for (let table = 2; table <= 9; table++)
    for (let by = 1; by <= 10; by++) {
      record[`mul:${Math.min(table, by)}x${Math.max(table, by)}`] = { box: 5 };
      record[`div:${table * by}/${table}`] = { box: 5 };
    }
  for (const table of [6, 7, 8, 9]) record[`mul:${table}x10`] = { box: 1 };
  return record;
}
const RECORD: Record<Region, Record<string, { box: number }>> = {
  tower: towerRecord(),
  forest: { 'div:30/3': { box: 1 }, 'div:40/4': { box: 1 }, 'div:50/5': { box: 1 } },
};

async function enter(page: Page, region: Region): Promise<void> {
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
  await page.evaluate((record) => window.__game?.seedFactStats(record), RECORD[region]);
  await page.evaluate((r) => window.__game?.teleportToGate(r), region);
  await page.locator('#interact').click();
  await expect(page.locator(`.${region}-panel`)).toBeVisible();
}

async function typeAnswer(page: Page, region: Region, value: number): Promise<void> {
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

/** What a child would see go wrong with the four sums, at every frame. */
async function problems(page: Page, region: Region, state: string): Promise<string[]> {
  const found: string[] = [];
  for (const [width, height] of FRAMES) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(150);
    const here = await page.evaluate(
      ([r, minFont]) => {
        const out: string[] = [];
        const panel = document.querySelector(`.${r}-panel`) as HTMLElement;
        const card = panel.querySelector(`.${r}-question`) as HTMLElement;
        const rows = [...card.querySelectorAll<HTMLElement>(`.${r}-family__row`)];
        if (rows.length !== 4) out.push(`${rows.length} sums`);
        const cardBox = card.getBoundingClientRect();
        for (const row of rows) {
          const text = row.textContent?.trim() ?? '';
          const range = document.createRange();
          range.selectNodeContents(row);
          const boxes = [...range.getClientRects()].filter((b) => b.width > 0);
          const middles = boxes.map((b) => b.top + b.height / 2);
          const font = parseFloat(getComputedStyle(row).fontSize);
          if (Math.max(...middles) - Math.min(...middles) > font / 2) out.push(`"${text}" breaks`);
          if (Math.max(...boxes.map((b) => b.right)) > cardBox.right + 1)
            out.push(`"${text}" runs past the card`);
          if (font < Number(minFont)) out.push(`"${text}" is ${font}px`);
        }
        const over = panel.scrollHeight - panel.clientHeight;
        if (over > 1) out.push(`panel scrolls ${over}px`);
        return out;
      },
      [region, MIN_SUM_FONT_PX] as const,
    );
    found.push(...here.map((p) => `${region} ${state} ${width}x${height}: ${p}`));
  }
  await page.setViewportSize({ width: 740, height: 360 });
  await page.waitForTimeout(150);
  return found;
}

for (const region of ['tower', 'forest'] as const)
  test(`${region} keeps each related sum on one line in phone landscape`, async ({
    page,
  }, info) => {
    test.skip(info.project.name !== 'desktop-chromium', 'the frames are set by the test itself');
    await enter(page, region);
    if (region === 'tower') await climbToFamily(page);
    const house = page.locator(`.${region}-house b`);
    await expect(house).toHaveCount(3);
    const [a, b, product] = (await house.allTextContents()).map(Number) as [number, number, number];
    expect([a, b], 'the family under test has a ten').toContain(10);
    const found = await problems(page, region, 'asking');
    const answers = [product, product, b, a];
    for (const [i, answer] of answers.entries()) {
      if (i === answers.length - 1) {
        await typeAnswer(page, region, answer + 1);
        await page.locator(`.${region}-hint-button`).click();
        found.push(...(await problems(page, region, 'hint')));
      }
      await typeAnswer(page, region, answer);
    }
    await expect(page.locator(`.${region}-next`)).toBeVisible();
    found.push(...(await problems(page, region, 'solved')));
    expect(found).toEqual([]);
  });

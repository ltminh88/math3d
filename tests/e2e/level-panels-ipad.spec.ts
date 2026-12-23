// iPad frames: the question panel of every maths level fits without
// scrolling, in every state (asking each step, hints 1-3, wrong with the
// hints open, done), Vietnamese and English, buttons at least 44 px and the
// hint/next buttons in sight. The heaviest question forms (from the
// level-states sweep table) are presented through each level's own
// controller and the field panel is measured as it opens. The tiling board and money-pick-notes belong to
// another lane and are left out.
import { type Page, test } from '@playwright/test';
import { expect, waitForStoreBoot } from './legacy-live-save-fixtures';
import { LEVEL_PANEL_EXTRA_FRAMES, measureIpadPanelInPage } from './level-panels-ipad-measure';
import { type SweepRecord, sweepSkillLevelInPage } from './level-states-sweep-drive';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: 180_000 });

const FRAMES: Array<[number, number]> = [
  [1194, 834],
  LEVEL_PANEL_EXTRA_FRAMES[0] as [number, number],
  [744, 1133],
];
const HEAVY: Record<string, string[]> = {
  garden: ['add-sub-bar-model-wp', 'pattern-add', 'expr-order'],
  cave: ['choose-all-correct', 'wp-times-compare', 'meas-perimeter-rect'],
  market: ['clock-read-5min', 'calendar-weekday', 'money-change-back'],
  numberfort: ['num-place-value-10000', 'num-sequence-1000', 'num-order-100000'],
  workshop: ['meas-perimeter-square', 'meas-perimeter-rect', 'meas-temperature-compare'],
};
const ALL_LEVELS = [
  'field',
  'forest',
  'city',
  'tower',
  'garden',
  'valley',
  'workshop',
  'cave',
  'market',
  'numberfort',
];

async function boot(page: Page, lang: string): Promise<void> {
  await page.addInitScript((l) => {
    localStorage.setItem('math3d.settings', JSON.stringify({ lang: l }));
  }, lang);
  await page.goto('/');
  await waitForStoreBoot(page, { timeout: 120_000 });
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').click();
  await expect(page.locator('body')).toHaveClass(/playing/);
  await page.evaluate(
    (done) => window.__game?.seedProgress({ bridgeComplete: true, completedLevels: done }),
    ALL_LEVELS,
  );
}

async function enter(page: Page, level: string): Promise<void> {
  await page.evaluate((r) => window.__game?.teleportToGate(r), level);
  const interact = page.locator('#interact');
  await expect(interact).toBeVisible();
  await interact.click();
  await expect(page.locator(`.${level}-panel`)).toBeVisible();
  await page.waitForTimeout(300);
}

async function leave(page: Page): Promise<void> {
  await page.locator('.level-leave').click();
  await expect.poll(() => page.evaluate(() => window.__game?.levelRunning())).toBe(false);
}

const bad = (r: SweepRecord): boolean =>
  r.scrollY > 1 ||
  r.scrollX > 1 ||
  r.smallButtons > 0 ||
  r.clipped > 0 ||
  r.covered > 0 ||
  r.flatPictures > 0 ||
  r.brokenAnswers > 0 ||
  r.escapedPictureParts > 0 ||
  r.hintInSight === false ||
  r.nextInSight === false ||
  r.state.startsWith('present-error');

for (const lang of ['vi', 'en'])
  test(`level panels fit iPad frames without scrolling (${lang})`, async ({ page }) => {
    const failures: string[] = [];
    const measureSource = measureIpadPanelInPage.toString();
    const collect = (where: string, records: SweepRecord[]) => {
      for (const r of records.filter(bad))
        failures.push(
          `${where} ${r.label} ${r.state}: scroll ${r.scrollY}/${r.scrollX} ` +
            `smallButtons ${r.smallButtons} clipped ${r.clipped} covered ${r.covered} ` +
            `hint ${r.hintInSight} next ${r.nextInSight} flat ${r.flatPictures} broken ${r.brokenAnswers} escaped ${r.escapedPictureParts} ${r.sample}`,
        );
    };
    await boot(page, lang);
    for (const [level, skills] of Object.entries(HEAVY)) {
      await enter(page, level);
      for (const [width, height] of FRAMES) {
        await page.setViewportSize({ width, height });
        await page.waitForTimeout(120);
        const records = await page.evaluate(sweepSkillLevelInPage, {
          level,
          tiers: [1, 2, 3],
          seeds: [1, 2],
          measureSource,
          skills,
        });
        collect(`${lang} ${level} ${width}x${height}`, records);
      }
      await leave(page);
    }
    await enter(page, 'field');
    for (const [width, height] of FRAMES) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(120);
      const m = await page.evaluate(measureIpadPanelInPage, 'field');
      collect(`${lang} field ${width}x${height}`, [{ ...m, label: 'field', state: 'asking' }]);
    }
    await leave(page);
    expect(failures.slice(0, 40), `${failures.length} states do not fit`).toEqual([]);
  });

test('cave choose-all panels stay under 734px without scrolling on full iPad frames', async ({
  page,
}) => {
  await boot(page, 'vi');
  await enter(page, 'cave');
  const failures: string[] = [];
  for (const [width, height] of [
    [1194, 834],
    [1180, 820],
  ] as Array<[number, number]>) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(120);
    const rows = await page.evaluate(() => {
      const hook = (
        window as unknown as {
          __levelSweep?: { present(skill: string, seed: number, tier: number): unknown };
        }
      ).__levelSweep;
      if (!hook) throw new Error('no __levelSweep hook');
      const panel = document.querySelector('.cave-panel') as HTMLElement;
      const out: Array<{ tier: number; seed: number; height: number; scroll: number }> = [];
      for (const tier of [1, 2, 3])
        for (let seed = 1; seed <= 20; seed++) {
          hook.present('choose-all-correct', seed, tier);
          let scroll = panel.scrollHeight - panel.clientHeight;
          for (const el of panel.querySelectorAll('*')) {
            const node = el as HTMLElement;
            if (/auto|scroll/.test(getComputedStyle(node).overflowY))
              scroll = Math.max(scroll, node.scrollHeight - node.clientHeight);
          }
          out.push({
            tier,
            seed,
            height: Math.round(panel.getBoundingClientRect().height * 10) / 10,
            scroll: Math.round(scroll),
          });
        }
      return out;
    });
    for (const row of rows)
      if (row.height >= 734 || row.scroll > 1)
        failures.push(
          `${width}x${height} tier ${row.tier} seed ${row.seed}: height ${row.height} scroll ${row.scroll}`,
        );
  }
  await leave(page);
  expect(failures.slice(0, 40), `${failures.length} cave questions do not fit`).toEqual([]);
});

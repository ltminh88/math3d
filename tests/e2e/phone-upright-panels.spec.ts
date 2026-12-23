import { type Page, test } from '@playwright/test';
import { expect } from './legacy-live-save-fixtures';
import {
  CHAIN,
  enter,
  giveStep,
  measurePanel,
  type State,
  type Step,
  state,
} from './level-hint-rungs-drive';

test.use({ locale: 'vi-VN', hasTouch: true });
test.describe.configure({ timeout: 170_000 });

// Upright phones, including Safari frames with the browser bars showing.
const SIZES = [
  [360, 640],
  [390, 664],
  [375, 553],
  [393, 659],
  [414, 720],
  [430, 740],
] as const;
const REGIONS = ['garden', 'cave', 'workshop', 'market'] as const;

const firstStep = (region: string, s: State): Step | null => {
  if (region === 'workshop') return (s.steps as Step[] | undefined)?.[s.stepIndex ?? 0] ?? null;
  if (region === 'garden')
    return typeof s.step === 'string'
      ? {
          kind: s.step,
          answer: s.expected as number,
          label: String(s.expected),
          index:
            s.step === 'choice'
              ? (s.choices ?? []).map(String).indexOf(String(s.expected))
              : undefined,
        }
      : null;
  return (s.expected as Step) ?? null;
};

async function check(page: Page, region: string, label: string, failures: string[]) {
  for (const [w, h] of SIZES) {
    await page.setViewportSize({ width: w, height: h });
    await page.waitForTimeout(60);
    const m = await measurePanel(page, region);
    if ((h >= 640 && m.scroll > 0) || m.overlaps > 0 || m.zoomOverlap || m.small > 0)
      failures.push(
        `${region} ${label} ${w}x${h} scroll=${m.scroll} overlaps=${m.overlaps} ` +
          `zoom=${m.zoomOverlap} small=${m.small} pic=${m.pic} minPic=${m.minPic} ${m.sample}`,
      );
  }
  await page.setViewportSize({ width: 412, height: 839 });
  await page.waitForTimeout(120);
}

test('upright phone panels: garden, cave, workshop, market', async ({ page }) => {
  const failures: string[] = [];
  for (const [i, region] of REGIONS.entries()) {
    if (i === 0) await enter(page, region);
    else {
      await page.setViewportSize({ width: 412, height: 839 });
      await page.locator('.level-leave').click();
      await page.waitForTimeout(300);
      const done = CHAIN.slice(0, CHAIN.indexOf(region));
      await page.evaluate(
        (d) => window.__game?.seedProgress({ bridgeComplete: true, completedLevels: d }),
        done,
      );
      await page.evaluate((r) => window.__game?.teleportToGate(r), region);
      await expect(page.locator('#interact')).toBeVisible();
      await page.locator('#interact').click();
      await expect(page.locator(`.${region}-panel`)).toBeVisible();
      await page.waitForTimeout(300);
    }
    await check(page, region, 'asking', failures);
    const hint = page.locator(`.${region}-hint-button`);
    if (await hint.isVisible().catch(() => false)) await hint.click();
    await page.waitForTimeout(120);
    await check(page, region, 'hint', failures);
    const step = firstStep(region, await state(page, region));
    if (step) await giveStep(page, region, step, false);
    await page.waitForTimeout(120);
    await check(page, region, 'wrong', failures);
  }
  expect(failures, failures.join('\n')).toEqual([]);
});

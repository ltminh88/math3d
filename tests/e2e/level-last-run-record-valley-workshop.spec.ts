// Entering a map stage records its first round into that stage's last-run list
// the moment the round shows, and the next entry draws its first round around
// the previous run: valley and workshop stage 1, whose round flows are built
// in their 3D scenes. Taps on touch projects, clicks on desktop.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitForStoreBoot } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });

interface StageOne {
  readonly id: string;
  readonly gate: string;
  readonly panel: string;
  /** Levels done before it, so its gate is open and its next stage is 1. */
  readonly done: readonly string[];
}

const STAGE_ONE: readonly StageOne[] = [
  {
    id: 'valley',
    gate: 'Vào Cổng Thung Lũng Hình Học',
    panel: '.valley-panel',
    done: ['field', 'forest', 'city', 'tower', 'garden'],
  },
  {
    id: 'workshop',
    gate: 'Vào Cổng Xưởng Đo Đạc',
    panel: '.workshop-panel',
    done: ['field', 'forest', 'city', 'tower', 'garden', 'valley'],
  },
];

async function enterStageOne(page: Page, level: StageOne, tap: boolean): Promise<void> {
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').click();
  await expect(page.locator('body')).toHaveClass(/playing/);
  await page.evaluate(
    (done) => window.__game?.seedProgress({ bridgeComplete: true, completedLevels: done }),
    level.done,
  );
  expect(await page.evaluate((id) => window.__game?.gateStatus(id), level.id)).toBe('open');
  await page.evaluate((id) => window.__game?.teleportToGate(id), level.id);
  const interact = page.locator('#interact');
  await expect(interact).toContainText(level.gate);
  if (tap) await interact.tap();
  else await interact.click();
  await expect(page.locator(level.panel)).toBeVisible();
}

async function leaveLevel(page: Page, tap: boolean): Promise<void> {
  const leave = page.locator('.level-leave');
  if (tap) await leave.tap();
  else await leave.click();
  await expect.poll(() => page.evaluate(() => window.__game?.levelRunning())).toBe(false);
}

async function readLastRun(page: Page, levelId: string): Promise<number[]> {
  const stored = await page.evaluate(() => ({
    profile: window.__game?.snapshot()?.profile.id,
    lists: JSON.parse(localStorage.getItem('math3d.lastRunItems') ?? '{}') as Record<
      string,
      number[]
    >,
  }));
  expect(stored.profile, 'the active profile').toBeTruthy();
  return stored.lists[`${stored.profile}:level:${levelId}:1`] ?? [];
}

for (const level of STAGE_ONE) {
  test(`${level.id} stage 1 records its first round and the next entry draws around it`, async ({
    page,
  }, info) => {
    const tap = !!info.project.use.hasTouch;
    await enterStageOne(page, level, tap);
    const first = await readLastRun(page, level.id);
    expect(first.length, `fingerprints kept for ${level.id} stage 1`).toBeGreaterThanOrEqual(1);
    const firstFp = first[0];
    expect(firstFp, 'the first entry records a fingerprint').toBeDefined();
    await leaveLevel(page, tap);
    await enterStageOne(page, level, tap);
    const second = await readLastRun(page, level.id);
    expect(second.length, `fingerprints kept for ${level.id} stage 1`).toBeGreaterThanOrEqual(1);
    expect(second[0], 'the next entry draws its first round around the previous run').not.toBe(
      firstFp,
    );
  });
}

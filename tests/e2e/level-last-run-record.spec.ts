// Entering a map stage records its first round into that stage's last-run list in
// device storage the moment the round shows: garden and cave stage 1, whose round
// flows are built in their 3D scenes. Taps on touch projects, clicks on desktop.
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
    id: 'garden',
    gate: 'Vào Cổng Khu Vườn Quy Luật',
    panel: '.garden-panel',
    done: ['field', 'forest', 'city', 'tower'],
  },
  {
    id: 'cave',
    gate: 'Vào Cổng Hang Đố Vui',
    panel: '.cave-panel',
    done: ['field', 'forest', 'city', 'tower', 'garden', 'valley', 'workshop'],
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

for (const level of STAGE_ONE) {
  test(`${level.id} stage 1 keeps its first round in the stage's last-run list`, async ({
    page,
  }, info) => {
    await enterStageOne(page, level, !!info.project.use.hasTouch);
    const stored = await page.evaluate(() => ({
      profile: window.__game?.snapshot()?.profile.id,
      lists: JSON.parse(localStorage.getItem('math3d.lastRunItems') ?? '{}') as Record<
        string,
        number[]
      >,
    }));
    expect(stored.profile, 'the active profile').toBeTruthy();
    const list = stored.lists[`${stored.profile}:level:${level.id}:1`] ?? [];
    expect(list.length, `fingerprints kept for ${level.id} stage 1`).toBeGreaterThanOrEqual(1);
  });
}

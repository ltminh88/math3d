// Getting a browser test into the reasoning challenge that ends a run of the field or the tower:
// the save it starts from, the rounds before it, and the answers it takes.
import type { Locator, Page } from '@playwright/test';
import { expect, waitForStoreBoot } from './legacy-live-save-fixtures';

export type ChallengeRegion = 'field' | 'tower';
type FactRecord = Record<string, { box: number; attempts: number }>;
export type ChallengeStep =
  | { kind: 'number'; answer: number }
  | { kind: 'choice'; label: string }
  | { kind: 'multi'; ids: string[] }
  | { kind: 'verdict'; answer: boolean };

function tables(from: number, to: number): FactRecord {
  const record: FactRecord = {};
  for (let table = from; table <= to; table++)
    for (let by = 1; by <= 10; by++) {
      record[`mul:${Math.min(table, by)}x${Math.max(table, by)}`] = { box: 3, attempts: 3 };
      record[`div:${table * by}/${table}`] = { box: 3, attempts: 3 };
    }
  return record;
}

/** The skill asked least comes first, so the tower ends on a story with a choice, then a number. */
const RECORDS: Record<ChallengeRegion, FactRecord> = {
  field: tables(3, 4),
  tower: {
    ...tables(2, 9),
    'sk:expr-brackets': { box: 5, attempts: 1 },
    'sk:expr-order': { box: 5, attempts: 9 },
    'sk:tf-explain': { box: 5, attempts: 9 },
  },
};

export async function typeOnPad(pad: Locator, value: number): Promise<void> {
  for (const digit of String(value))
    await pad.getByRole('button', { name: digit, exact: true }).click();
  await pad.getByRole('button', { name: 'Xong' }).click();
}

async function solveFieldPatch(page: Page, patch: number): Promise<void> {
  await page.waitForFunction(
    (n) => window.__field?.state().phase === 'answer' && window.__field?.state().index === n,
    patch,
  );
  const total = await page.evaluate(() => window.__field?.state().total);
  await typeOnPad(page.locator('.field-pad'), total as number);
  await page.waitForFunction(() => window.__field?.state().phase === 'solved');
  await page.locator('.field-next').click();
}

async function solveTowerFloor(page: Page, floor: number): Promise<void> {
  await expect(page.locator(`.tower-panel[data-floor="${floor}"]`)).toBeVisible();
  for (;;) {
    const s = await page.evaluate(() => window.__tower?.state());
    if (!s || s.step === null) break;
    if (s.step === 'number')
      await typeOnPad(page.locator('.tower-panel .kit-pad'), s.expected as number);
    else {
      const index =
        s.step === 'choice' ? s.choices.indexOf(s.expected as number) : s.expected ? 0 : 1;
      await page.locator(`.tower-answers .answer[data-index="${index}"]`).click();
    }
  }
  await page.locator('.tower-next').click();
}

/** Plays the level up to its challenge and returns what each step of it takes. */
export async function openChallengeRound(
  page: Page,
  region: ChallengeRegion,
): Promise<ChallengeStep[]> {
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').click();
  await expect(page.locator('body')).toHaveClass(/playing/);
  await page.evaluate((record) => window.__game?.seedFactStats(record), RECORDS[region]);
  await page.evaluate(
    (completedLevels) => window.__game?.seedProgress({ bridgeComplete: true, completedLevels }),
    region === 'tower' ? ['field', 'forest', 'city'] : [],
  );
  await page.evaluate((r) => window.__game?.teleportToGate(r), region);
  await page.locator('#interact').click();
  await expect(page.locator('.level-layer')).toHaveAttribute('data-draw-calls', /\d+/);
  const round = page.locator('.reasoning-round');
  for (let i = 0; i < 7 && (await round.count()) === 0; i++)
    await (region === 'tower' ? solveTowerFloor(page, i) : solveFieldPatch(page, i));
  await expect(round).toBeVisible();
  return (await page.evaluate(() => window.__reasoningRound?.steps)) as ChallengeStep[];
}

/** Gives the right answer to one step of the challenge. */
export async function answerChallengeStep(row: Locator, step: ChallengeStep): Promise<void> {
  if (step.kind === 'number') await typeOnPad(row.locator('.kit-pad'), step.answer);
  else if (step.kind === 'choice')
    await row
      .locator('.kit-choices')
      .getByRole('button', { name: step.label, exact: true })
      .click();
  else if (step.kind === 'verdict') await row.locator(`[data-verdict="${step.answer}"]`).click();
  else {
    for (const id of step.ids) await row.locator(`[data-choice="${id}"]`).click();
    await row.locator('.kit-multi__done').click();
  }
  await expect(row).toHaveClass(/kit-step--done/);
}

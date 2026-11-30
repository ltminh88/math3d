// Quick check (boost, Phase 5B): the 12-probe adaptive check from the daily
// screen. Entry is the Milo dialog's quick-check button (due when never done
// or 14+ days since the last check). The run pays no coins and no XP, and a
// wrong first pick inserts one retry of the same probe — so a wrong first
// answer drops the last probe, which the next check (14 days later) puts
// first.
//
// The date is seeded by overriding Date.now only (addInitScript +
// __advanceDays), the same trick as daily-practice.spec.ts.
import { type Locator, type Page, type TestInfo, test } from '@playwright/test';
import type { QuickCheckTestHook } from '../../src/ui/quick-check-test-hook';
import { expect, SLOW_TEST_MS, waitDialogSettled } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS * 3 });

const DAY1_MS = new Date(2026, 10, 20, 8, 0, 0).getTime();

declare global {
  interface Window {
    __advanceDays?: (days: number) => void;
    __quickCheck?: QuickCheckTestHook;
  }
}

async function seedDate(page: Page): Promise<void> {
  await page.addInitScript((startMs) => {
    let shiftMs = 0;
    Date.now = () => startMs + shiftMs;
    (window as unknown as { __advanceDays: (days: number) => void }).__advanceDays = (
      days: number,
    ) => {
      shiftMs += days * 24 * 60 * 60 * 1000;
    };
  }, DAY1_MS);
}

const isTouch = (info: TestInfo) => info.project.use.hasTouch === true;

async function boot(page: Page): Promise<void> {
  await seedDate(page);
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-boot', 'ready', { timeout: 120_000 });
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').click();
  await expect(page.locator('body')).toHaveClass(/playing/);
  await page.evaluate(() => window.__game?.seedStageProgress('field', [1]));
}

async function openMilo(page: Page, touch: boolean): Promise<void> {
  await page.evaluate(() => window.__game?.teleport(-3, 3.6));
  const interact = page.locator('#interact');
  await expect(interact).toContainText('Nói chuyện với VLM');
  if (touch) await interact.tap();
  else await interact.click();
  await expect(page.locator('#dialog')).toHaveAttribute('open', '');
  await expect(page.locator('#dialog-content')).toContainText('Chào bạn, mình là VLM!');
}

async function openQuickCheck(page: Page, touch: boolean): Promise<void> {
  const button = page.locator('#quick-check-guide-button');
  await expect(button).toBeVisible();
  if (touch) await button.tap();
  else await button.click();
  await expect(page.locator('#dialog-content')).toContainText('Kiểm tra nhanh');
  // The run mounts the test hook after the dialog title renders; wait for it
  // (and its first plan) before solving, or the first read races the mount.
  await page.waitForFunction(() => window.__quickCheck?.steps?.() != null);
}

const blur = (page: Page) =>
  page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());

async function press(page: Page, target: Locator, touch: boolean): Promise<void> {
  if (touch) await target.tap();
  else {
    await target.focus();
    await page.keyboard.press('Enter');
  }
}

async function typeNumber(page: Page, pad: Locator, value: number, touch: boolean) {
  if (touch) {
    for (const digit of String(value))
      await pad.getByRole('button', { name: digit, exact: true }).tap();
    await pad.getByRole('button', { name: 'Xong' }).tap();
  } else {
    await blur(page);
    await page.keyboard.type(String(value));
    await page.keyboard.press('Enter');
  }
}

/** Solves the current item on the first try; returns its probe id. */
async function solveItem(page: Page, touch: boolean): Promise<string> {
  const hook = await page.evaluate(() => {
    const h = window.__quickCheck;
    return h ? { state: h.state(), steps: h.steps() } : null;
  });
  if (!hook?.steps) throw new Error('quick-check hook missing');
  const panel = page.locator('#dialog-content');
  for (const [i, step] of hook.steps.entries()) {
    const row = panel.locator('.daily-steps .kit-step').nth(i);
    if (step.kind === 'number' && typeof step.answer === 'number')
      await typeNumber(page, row.locator('.kit-pad'), step.answer, touch);
    else if (step.kind === 'choice' && step.label)
      await press(
        page,
        row.locator('.kit-choices').getByRole('button', { name: step.label, exact: true }),
        touch,
      );
    else throw new Error(`unsupported quick-check step: ${step.kind}`);
    await expect(row).toHaveClass(/kit-step--done/);
  }
  await expect(panel.locator('.feedback')).toHaveClass(/success/);
  return hook.state.probeId;
}

/** Picks a wrong choice on the first step, then solves it; returns the probe id. */
async function solveItemWrongFirst(page: Page, touch: boolean): Promise<string> {
  const hook = await page.evaluate(() => {
    const h = window.__quickCheck;
    return h ? { state: h.state(), steps: h.steps() } : null;
  });
  if (!hook?.steps) throw new Error('quick-check hook missing');
  const panel = page.locator('#dialog-content');
  const step = hook.steps[0];
  if (step?.kind !== 'choice' || !step.label) throw new Error('first step is not a choice');
  const row = panel.locator('.daily-steps .kit-step').nth(0);
  const wrong = row
    .locator('.kit-choices')
    .getByRole('button')
    .filter({ hasNotText: step.label })
    .first();
  await expect(wrong).toBeVisible();
  if (touch) await wrong.tap();
  else await wrong.click();
  await expect(row).not.toHaveClass(/kit-step--done/);
  for (const [i, s] of hook.steps.entries()) {
    const r = panel.locator('.daily-steps .kit-step').nth(i);
    if (s.kind === 'number' && typeof s.answer === 'number')
      await typeNumber(page, r.locator('.kit-pad'), s.answer, touch);
    else if (s.kind === 'choice' && s.label)
      await press(
        page,
        r.locator('.kit-choices').getByRole('button', { name: s.label, exact: true }),
        touch,
      );
    await expect(r).toHaveClass(/kit-step--done/);
  }
  await expect(panel.locator('.feedback')).toHaveClass(/success/);
  return hook.state.probeId;
}

async function tapNext(page: Page, touch: boolean): Promise<void> {
  const next = page.locator('#dialog-content .daily-next');
  await expect(next).toBeVisible();
  if (touch) await next.tap();
  else await next.click();
}

const coinsText = (page: Page) => page.locator('#coins').textContent();

test('full run: A A L x4 order, no coins, button gone afterwards', async ({ page }, info) => {
  const touch = isTouch(info);
  await boot(page);
  const before = await coinsText(page);
  await openMilo(page, touch);
  await openQuickCheck(page, touch);
  const probes: string[] = [];
  for (let i = 0; i < 12; i++) {
    probes.push(await solveItem(page, touch));
    await tapNext(page, touch);
  }
  expect(probes).toEqual([
    'add-sub-bug-choice:forgot-carry',
    'add-sub-bug-choice:carry-not-added',
    'meas-len-convert-far:unit-factor',
    'add-sub-bug-choice:smaller-from-larger',
    'add-sub-bug-choice:borrow-no-decrement',
    'meas-len-convert:unit-direction',
    'add-sub-bug-choice:zero-borrow-skip',
    'add-sub-bug-choice:zero-minus-n-zero',
    'meas-len-mixed:mixed-concat',
    'add-sub-bug-choice:misaligned-columns',
    'add-sub-bug-choice:second-regroup-dropped',
    'meas-len-compare:ignore-unit',
  ]);
  await expect(page.locator('#dialog-content')).toContainText('Xong rồi!');
  expect(await coinsText(page)).toBe(before);
  await waitDialogSettled(page);
  await page.locator('#close-dialog').click();
  await expect(page.locator('#dialog')).not.toHaveAttribute('open', '');
  // Done today: the button is gone until 14 days pass.
  await openMilo(page, touch);
  await expect(page.locator('#dialog-content #quick-check-guide-button')).toHaveCount(0);
  await waitDialogSettled(page);
  await page.locator('#close-dialog').click();
  await expect(page.locator('#dialog')).not.toHaveAttribute('open', '');
});

test('wrong first pick retries the same probe; the dropped probe comes first next time', async ({
  page,
}, info) => {
  const touch = isTouch(info);
  await boot(page);
  await openMilo(page, touch);
  await openQuickCheck(page, touch);
  const first = await solveItemWrongFirst(page, touch);
  expect(first).toBe('add-sub-bug-choice:forgot-carry');
  await tapNext(page, touch);
  const retry = await page.evaluate(() => window.__quickCheck?.state() ?? null);
  expect(retry?.retry).toBe(true);
  expect(retry?.probeId).toBe('add-sub-bug-choice:forgot-carry');
  // 10 more items, then the 12th: the retry consumed a slot, so the walk
  // ends at 12 items with the last probe unshown.
  for (let i = 0; i < 10; i++) {
    await solveItem(page, touch);
    await tapNext(page, touch);
  }
  await solveItem(page, touch);
  await tapNext(page, touch);
  await expect(page.locator('#dialog-content')).toContainText('Xong rồi!');
  await waitDialogSettled(page);
  await page.locator('#close-dialog').click();
  await expect(page.locator('#dialog')).not.toHaveAttribute('open', '');
  // 14 days later the dropped compare probe comes first.
  await page.evaluate(() => window.__advanceDays?.(14));
  await openMilo(page, touch);
  await openQuickCheck(page, touch);
  const nextFirst = await page.evaluate(() => window.__quickCheck?.state() ?? null);
  expect(nextFirst?.probeId).toBe('meas-len-compare:ignore-unit');
});

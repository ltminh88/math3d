// In English, a skill question in Daily practice reads in English: the hint at
// every rung of the ladder, the praise line and the reward pop after solving.
// (Unit level, src/ui/skill-question-english.test.ts, covers every skill and
// rung; this spec proves the mounted dialog shows the same English.)
import { type Locator, type Page, type TestInfo, test } from '@playwright/test';
import {
  expect,
  SLOW_TEST_MS,
  waitDialogSettled,
  waitForStoreBoot,
} from './legacy-live-save-fixtures';
import { installPopLog, popLog } from './trace-letter-drag';

test.use({ locale: 'en-US' });
test.describe.configure({ timeout: SLOW_TEST_MS * 3 });

const VIETNAMESE = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;

type PlannedStep =
  | { kind: 'number'; answer: number }
  | { kind: 'choice'; label: string }
  | { kind: 'multi'; ids: string[] }
  | { kind: 'verdict'; answer: boolean };

const isTouch = (info: TestInfo) => info.project.use.hasTouch === true;

async function bootInEnglish(page: Page): Promise<void> {
  await page.addInitScript(() => {
    if (!localStorage.getItem('math3d.settings'))
      localStorage.setItem('math3d.settings', JSON.stringify({ lang: 'en' }));
  });
  await page.goto('/');
  // The world build + store open can take over 30 s under parallel load on this VM.
  await waitForStoreBoot(page, { timeout: 120_000 });
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').click();
  await expect(page.locator('body')).toHaveClass(/playing/);
}

async function press(target: Locator, touch: boolean): Promise<void> {
  if (touch) await target.tap();
  else await target.click();
}

const blur = (page: Page) =>
  page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());

async function typeNumber(page: Page, pad: Locator, value: number, touch: boolean) {
  if (touch) {
    for (const digit of String(value))
      await pad.getByRole('button', { name: digit, exact: true }).tap();
    await pad.getByRole('button', { name: 'Done' }).tap();
  } else {
    await blur(page);
    await page.keyboard.type(String(value));
    await page.keyboard.press('Enter');
  }
}

/** Waits until a pop with the given text was created (see installPopLog). */
async function expectPop(page: Page, text: string): Promise<void> {
  try {
    await page.waitForFunction(
      (t) => ((window as unknown as { __popLog?: string[] }).__popLog ?? []).includes(t),
      text,
      { timeout: 10000 },
    );
  } catch {
    const log = JSON.stringify(await popLog(page));
    throw new Error(`no pop ${JSON.stringify(text)} created; pop log: ${log}`);
  }
}

test('daily practice: a skill question reads in English', async ({ page }, info) => {
  const touch = isTouch(info);
  await bootInEnglish(page);
  await page.evaluate(() => window.__game?.seedStageProgress('field', [1]));
  await page.evaluate(() => window.__game?.seedFactStats({ 'sk:wp-times-then-add': { box: 2 } }));
  await press(page.locator('#open-daily'), touch);
  await expect(page.locator('#dialog')).toHaveAttribute('open', '');
  await waitDialogSettled(page);
  await page.waitForFunction(() => '__daily' in window);
  const state = await page.evaluate(() => window.__daily?.state() ?? null);
  expect(state?.total).toBe(1);
  expect(state?.skillId).toBe('wp-times-then-add');
  await installPopLog(page);

  const content = page.locator('#dialog-content');
  await expect(content.locator('.daily-badge')).toContainText('Thinking challenge');
  await expect(content.locator('.daily-hint')).toContainText('Hint');
  await expect(content.locator('.daily-leave')).toContainText('Stop for now');
  // Every rung of the hint ladder reads in English.
  const hintArea = content.locator('.daily-hint-area');
  for (let rung = 1; rung <= 3; rung++) {
    await press(content.locator('.daily-hint'), touch);
    await expect(hintArea).toBeVisible();
    const text = ((await hintArea.textContent()) ?? '').trim();
    expect(text.length, `rung ${rung} hint`).toBeGreaterThan(0);
    expect(text, `rung ${rung} hint "${text}"`).not.toMatch(VIETNAMESE);
  }

  // Solve it from the planned steps: the praise line and the coin pop read English.
  const steps = (await page.evaluate(() => window.__daily?.steps() ?? null)) as
    | PlannedStep[]
    | null;
  if (!steps) throw new Error('daily skill hook missing');
  for (const [i, step] of steps.entries()) {
    const row = content.locator('.daily-steps .kit-step').nth(i);
    if (step.kind === 'number') await typeNumber(page, row.locator('.kit-pad'), step.answer, touch);
    else if (step.kind === 'choice')
      await press(
        row.locator('.kit-choices').getByRole('button', { name: step.label, exact: true }),
        touch,
      );
    else if (step.kind === 'verdict')
      await press(row.locator(`[data-verdict="${step.answer}"]`), touch);
    else {
      for (const id of step.ids) await press(row.locator(`[data-choice="${id}"]`), touch);
      await press(row.locator('.kit-multi__done'), touch);
    }
    await expect(row).toHaveClass(/kit-step--done/);
  }
  const feedback = ((await content.locator('.feedback').textContent()) ?? '').trim();
  expect(feedback.length).toBeGreaterThan(0);
  expect(feedback, `feedback "${feedback}"`).not.toMatch(VIETNAMESE);
  await expect(content.locator('.feedback')).toHaveClass(/success/);
  await expectPop(page, '+5 coins');
});

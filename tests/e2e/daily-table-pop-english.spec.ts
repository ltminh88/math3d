// In English, solving a table item in Daily practice pops "+5 coins" over the
// answer, not the Vietnamese "+5 xu". (Unit level, src/ui/reward-pop-english.test.ts,
// covers the pop texts; this spec proves the mounted dialog shows them.)
import { type Locator, type Page, test } from '@playwright/test';
import {
  expect,
  SLOW_TEST_MS,
  waitDialogSettled,
  waitForStoreBoot,
} from './legacy-live-save-fixtures';
import { readTableQuestionAnswer } from './table-question-parser';
import { installPopLog, popLog } from './trace-letter-drag';

test.use({ locale: 'en-US' });
test.describe.configure({ timeout: SLOW_TEST_MS * 3 });

async function bootInEnglish(page: Page): Promise<void> {
  await page.addInitScript(() => {
    if (!localStorage.getItem('math3d.settings'))
      localStorage.setItem('math3d.settings', JSON.stringify({ lang: 'en' }));
  });
  await page.goto('/');
  await waitForStoreBoot(page, { timeout: 120_000 });
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').click();
  await expect(page.locator('body')).toHaveClass(/playing/);
}

/** The shared parser reads every form but the English groups story. */
async function tableAnswer(content: Locator): Promise<number> {
  const story = content.locator('.quiz-word-story');
  if ((await story.count()) > 0) {
    const m = ((await story.textContent()) ?? '').match(/There are (\d+) groups with (\d+)/);
    if (m) return Number(m[1]) * Number(m[2]);
  }
  return readTableQuestionAnswer(content);
}

test('daily practice: the table item pop reads "+5 coins" in English', async ({ page }) => {
  await bootInEnglish(page);
  await page.evaluate(() => window.__game?.seedStageProgress('field', [1]));
  await page.evaluate(() => window.__game?.seedFactStats({ 'mul:3x4': { box: 1 } }));
  await page.locator('#open-daily').click();
  await expect(page.locator('#dialog')).toHaveAttribute('open', '');
  await waitDialogSettled(page);
  await page.waitForFunction(() => '__daily' in window);
  const state = await page.evaluate(() => window.__daily?.state() ?? null);
  expect(state?.kind).toBe('quiz');
  await installPopLog(page);

  const content = page.locator('#dialog-content');
  const answer = await tableAnswer(content);
  const answers = content.locator('.answers .answer');
  const values = await answers.evaluateAll((els) =>
    els.map((el) => Number((el as HTMLElement).dataset.value)),
  );
  const index = values.indexOf(answer);
  if (index === -1) throw new Error(`answer ${answer} not among ${values}`);
  await answers.nth(index).click();
  await expect(content.locator('#feedback')).toHaveClass(/success/);
  await expect(content.locator('#feedback')).toContainText('+5 coins');
  await expect.poll(() => popLog(page)).toContain('+5 coins');
});

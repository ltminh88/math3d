// Grade-3 Vietnamese in the daily sitting, once its stages open: Vietnamese questions
// join the maths ones and are played through by taps, the reading stage never joins,
// and the parent's progress tab counts the Vietnamese block. While the stages are still
// closed no Vietnamese question joins the sitting.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitDialogSettled } from './legacy-live-save-fixtures';
import { GRADE3_NAME, openAs } from './two-profiles-stand-in';
import { answerDailyVietnamese } from './viet3-answer-by-taps';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS });

const MATHS = ['wp-times-then-add', 'wp-divide-then-add', 'pattern-skip-count', 'geo-midpoint'];
const VIET = ['viet3-stage1', 'viet3-stage2', 'viet3-stage3', 'viet3-stage4'];

const daily = (page: Page) => page.evaluate(() => window.__daily?.state() ?? null);

async function openGrade3(page: Page, ready: boolean): Promise<void> {
  await page.addInitScript((flag) => {
    globalThis.__VIET3_READY__ = flag;
  }, ready);
  await openAs(page, GRADE3_NAME);
  await page.locator('#play').tap();
  await page.evaluate(() => window.__game?.seedStageProgress('field', [1]));
  await page.evaluate(
    (ids) =>
      window.__game?.seedFactStats(Object.fromEntries(ids.map((id) => [`sk:${id}`, { box: 1 }]))),
    [...MATHS, ...VIET],
  );
}

async function playSitting(page: Page): Promise<string[]> {
  const content = page.locator('#dialog-content');
  await page.locator('#open-daily').tap();
  await waitDialogSettled(page);
  await page.waitForFunction(() => '__daily' in window, undefined, { timeout: 30_000 });
  const total = (await daily(page))?.total ?? 0;
  const asked: string[] = [];
  for (let i = 0; i < total; i++) {
    await expect.poll(async () => (await daily(page))?.index).toBe(i);
    asked.push((await daily(page))?.skillId ?? '');
    await answerDailyVietnamese(page);
    await content.locator('.daily-next').tap();
  }
  await expect(content).toContainText('Xong rồi!');
  return asked;
}

test('vietnamese questions join the sitting, the reading stage never does', async ({
  page,
}, info) => {
  test.skip(info.project.name !== 'tablet-portrait', 'one touch screen is enough');
  await openGrade3(page, true);
  const asked = await playSitting(page);
  expect(asked.slice().sort()).toEqual([...MATHS, ...VIET.slice(1)].sort());
  expect(asked).not.toContain('viet3-stage1');
});

test('while vietnamese is closed, no vietnamese question joins the sitting', async ({
  page,
}, info) => {
  test.skip(info.project.name !== 'tablet-portrait', 'one touch screen is enough');
  await openGrade3(page, false);
  const asked = await playSitting(page);
  expect(asked.slice().sort()).toEqual([...MATHS].sort());
});

test("the parent's progress tab counts the vietnamese block", async ({ page }, info) => {
  test.skip(info.project.name !== 'tablet-portrait', 'one touch screen is enough');
  await openGrade3(page, true);
  await page.evaluate(() => window.__game?.seedStageProgress('viet3', [3, 2, 1]));
  await page.locator('#sticker-book-button').tap();
  await waitDialogSettled(page);
  await page.locator('[data-progress]').tap();
  await waitDialogSettled(page);
  const row = page.locator('.g1-progress-row[data-subject="viet3"]');
  await expect(row).toHaveCount(1);
  await expect(row).toContainText('Truyện, từ và câu');
  await expect(row).toContainText('Đã qua 3/4 chặng');
});

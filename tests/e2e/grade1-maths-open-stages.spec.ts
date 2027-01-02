// All six blocks of grade-1 maths are open for real: no test flag is set here, so the
// page of the younger child shows what a child at home sees. The older child sees no maths tab.
import { type Locator, type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitDialogSettled } from './legacy-live-save-fixtures';
import { answerDailyQuestion } from './play-part-of-a-run';
import {
  expectEnglishHomeOnly,
  GRADE1_NAME,
  GRADE3_NAME,
  openAs,
  type Press,
  presser,
} from './two-profiles-stand-in';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-landscape', 'one touch project is enough here');
});

const tab = (page: Page, name: string): Locator => page.getByRole('button', { name, exact: true });
const card = (page: Page, stage: number): Locator =>
  page.locator(`.english-home-card[data-stage="${stage}"]`);

test('the younger child finds all six maths blocks open beside English', async ({ page }, info) => {
  const press: Press = presser(info);
  await openAs(page, GRADE1_NAME);
  await expectEnglishHomeOnly(page);
  await expect(tab(page, 'Tiếng Anh')).toBeVisible();
  await press(tab(page, 'Toán'));
  await expect(page.locator('.english-home-title')).toHaveText('Toán lớp 1');

  // The first stage of each open block can be entered; the next one waits for it.
  for (const stage of [1, 7, 13]) await expect(card(page, stage), `stage ${stage}`).toBeEnabled();
  await expect(card(page, 2)).toBeDisabled();
  // Blocks still being written are not named on the page at all.
  const titles = page.locator('.english-home-block-title');
  await expect(titles).toHaveText([
    'Số đến 10',
    'Cộng, trừ trong 10',
    'Số đến 100',
    'Cộng, trừ trong 100',
    'Hình và vị trí',
    'Độ dài và thời gian',
  ]);

  // Stage 1 asks a question and takes an answer.
  await press(card(page, 1));
  await expect(page.locator('.level-layer .numberfort-card')).toBeVisible();
  const state = await page.evaluate(() => window.__math1?.state());
  const step = state?.steps[state.stepIndex];
  if (step?.kind !== 'choice') throw new Error(`stage 1 asks a ${step?.kind} question`);
  await press(page.locator('.numberfort-card .kit-choices button').nth(step.index));
  await expect
    .poll(async () => (await page.evaluate(() => window.__math1?.state()))?.answered)
    .toBe(true);
});

test('the daily practice holds at most seven maths questions', async ({ page }) => {
  await openAs(page, GRADE1_NAME);
  await expectEnglishHomeOnly(page);
  const maths = ['g1-count-to-5', 'g1-add-within-10', 'g1-take-within-10', 'g1-compare-sums'];
  const english = ['en-letters-a-d', 'en-words-a-d', 'en-topic-animals'];
  await page.evaluate(
    (skills) =>
      window.__game?.seedFactStats(
        Object.fromEntries(skills.map((id) => [`sk:${id}`, { box: 1 }])),
      ),
    [...maths, ...english],
  );
  await page.evaluate(() => window.__game?.seedStageProgress('math1', [1]));

  await page.locator('#english-home-daily').tap();
  await waitDialogSettled(page);
  await page.waitForFunction(() => '__daily' in window);
  const total = await page.evaluate(() => window.__daily?.state().total ?? 0);
  expect(total).toBeGreaterThan(0);

  const content = page.locator('#dialog-content');
  let mathsAsked = 0;
  for (let i = 0; i < total; i++) {
    await expect.poll(async () => page.evaluate(() => window.__daily?.state().index)).toBe(i);
    const skill = await page.evaluate(() => window.__daily?.state().skillId ?? '');
    if (skill.startsWith('g1-')) mathsAsked++;
    if (maths.includes(skill)) await answerDailyQuestion(page);
    else {
      // An English question: answer it through its own board, as the daily spec does.
      await expect
        .poll(() => page.evaluate(() => window.__game?.island.currentAnswer() ?? null))
        .not.toBeNull();
      const answer = (await page.evaluate(() => window.__game?.island.currentAnswer())) as {
        index?: number;
        pairs?: readonly { word: string }[];
        words?: readonly string[];
      };
      if (answer.index !== undefined)
        await content.locator('.english-choice').nth(answer.index).tap();
      for (const { word } of answer.pairs ?? [])
        for (const side of [0, 1])
          await content
            .locator('.english-pair-column')
            .nth(side)
            .getByRole('button', { name: word, exact: true })
            .tap();
      for (const word of answer.words ?? [])
        await content.getByRole('button', { name: word, exact: true }).tap();
      if ((answer.words ?? []).length > 0) await content.locator('.english-check').tap();
      const listen = content.locator('.english-listen');
      if (await listen.isVisible()) await listen.tap();
    }
    await content.locator('.daily-next').tap();
  }
  expect(mathsAsked).toBeGreaterThan(0);
  expect(mathsAsked).toBeLessThanOrEqual(7);
});

test('the older child has no maths tab', async ({ page }, info) => {
  const press: Press = presser(info);
  await openAs(page, GRADE3_NAME);
  await expect(page.locator('#welcome')).toBeVisible();
  await press(page.locator('#play-english'));
  await expect(page.locator('#english-home')).toBeVisible();
  await expect(page.locator('.home-subject-tab')).toHaveText(['Tiếng Anh', 'Tiếng Việt']);
  await expect(tab(page, 'Toán')).toHaveCount(0);
});

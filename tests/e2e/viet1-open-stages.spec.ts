// All six blocks of grade-1 Vietnamese are open for real: no test flag is set here, so
// the page of the younger child shows what a child at home sees, in both languages.
import { type Locator, type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { GRADE1_NAME, openAs, type Press, presser } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-landscape', 'one touch project is enough here');
});

const tab = (page: Page, name: string): Locator => page.getByRole('button', { name, exact: true });
const card = (page: Page, stage: number): Locator =>
  page.locator(`.english-home-card[data-stage="${stage}"]`);

const WORDS = {
  vi: {
    tab: 'Tiếng Việt',
    blocks: ['Âm và dấu', 'Vần', 'Vần khó', 'Câu', 'Truyện và đoạn văn', 'Đọc hiểu'],
  },
  en: {
    tab: 'Vietnamese',
    blocks: [
      'Sounds and tones',
      'Rhymes',
      'Hard rhymes',
      'Sentences',
      'Stories and texts',
      'Reading',
    ],
  },
} as const;

for (const lang of ['vi', 'en'] as const) {
  test(`all six Vietnamese blocks stand open on the home page, ${lang}`, async ({ page }, info) => {
    const press: Press = presser(info);
    await page.addInitScript((l) => {
      localStorage.setItem('math3d.settings', JSON.stringify({ lang: l }));
    }, lang);
    await openAs(page, GRADE1_NAME);
    await expect(page.locator('#english-home')).toBeVisible();
    await press(tab(page, WORDS[lang].tab));
    await expect(page.locator('#english-home')).toHaveAttribute('data-subject', 'vietnamese');

    // Every block stands with its four cards: the first can be entered,
    // the next three wait for the stage before them.
    const titles = page.locator('.english-home-block-title');
    for (const [at, title] of WORDS[lang].blocks.entries())
      await expect(titles.nth(at)).toHaveText(title);
    // The first stage of every open block can be entered; the rest wait for
    // the stage before them.
    for (const stage of [1, 5, 9, 13, 17, 21]) await expect(card(page, stage)).toBeEnabled();
    for (const stage of [2, 6, 10, 11, 12, 14, 18, 22, 24])
      await expect(card(page, stage)).toBeDisabled();

    // A star on stage 9 opens stage 10; stage 11 still waits.
    await page.evaluate(() => window.__game?.seedStageProgress('viet1', Array(9).fill(2)));
    await expect(card(page, 10)).toBeEnabled();
    await expect(card(page, 11)).toBeDisabled();

    // Stars through stage 23 open the last stage, 24.
    await page.evaluate(() => window.__game?.seedStageProgress('viet1', Array(23).fill(2)));
    await expect(card(page, 24)).toBeEnabled();

    // Stage 9 asks a question; open its block first.
    await press(titles.nth(2));
    await card(page, 9).scrollIntoViewIfNeeded();
    await press(card(page, 9));
    await expect(page.locator('.viet1-panel')).toBeVisible();
    const total = await page.evaluate(
      () =>
        (window as unknown as { __viet1?: { state(): { total: number } } }).__viet1?.state().total,
    );
    expect(total).toBe(8);
  });
}

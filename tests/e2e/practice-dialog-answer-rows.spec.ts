// The answers of a question stand in even rows in the practice dialog: four of them four or two
// to a row (whole sentences one to a row on an upright phone), never three and one or two over two
// single ones, so none looks like an afterthought. Every row fills the width there is, so each
// answer is wide enough to hit without aiming.
import { type Page, test } from '@playwright/test';
import { SKILL_CATALOG } from '../../src/learning/skill-catalog';
import { expect, SLOW_TEST_MS, waitDialogSettled } from './legacy-live-save-fixtures';
import { GRADE3_NAME, openAs } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });

test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'every frame is set by hand');
});

const FRAMES = [
  { width: 360, height: 640 },
  { width: 390, height: 844 },
  { width: 412, height: 839 },
  { width: 667, height: 375 },
  { width: 740, height: 360 },
  { width: 768, height: 1024 },
  { width: 834, height: 1194 },
  { width: 1080, height: 810 },
  { width: 1194, height: 834 },
  { width: 1280, height: 720 },
];
/** The first draw of every question, and one in which an answer is a whole sentence. */
const SEEDS = [1, 7];
const MATH_SKILLS = SKILL_CATALOG.filter((skill) => skill.family !== 'english').map((s) => s.id);

interface AnswerRows {
  name: string;
  /** Answers in each row, from the top. */
  rows: number[];
  narrowest: number;
  /** The widest empty stretch beside a row, px. */
  empty: number;
}

/** The answers of every question that opens with a choice. */
async function answerRows(page: Page): Promise<AnswerRows[]> {
  return page.evaluate(
    ({ skillIds, seeds }) => {
      const found: AnswerRows[] = [];
      for (const id of skillIds)
        for (const tier of [1, 2, 3] as const)
          for (const seed of seeds) {
            window.__game?.openPracticeItem(id, seed, tier);
            const asked = document.querySelector('#dialog-content .kit-step:not(.kit-step--done)');
            const boxes = [...(asked?.querySelectorAll('.kit-choices button') ?? [])].map(
              (button) => button.getBoundingClientRect(),
            );
            if (boxes.length === 0) continue;
            const tops = [...new Set(boxes.map((box) => Math.round(box.top)))];
            const rows = tops.map((top) => boxes.filter((box) => Math.round(box.top) === top));
            const end = asked?.querySelector('.kit-choices')?.getBoundingClientRect().right ?? 0;
            found.push({
              name: `${id} ${tier}/${seed}`,
              rows: rows.map((row) => row.length),
              narrowest: Math.round(Math.min(...boxes.map((box) => box.width))),
              empty: Math.round(Math.max(...rows.map((row) => end - (row.at(-1)?.right ?? 0)))),
            });
          }
      return found;
    },
    { skillIds: MATH_SKILLS, seeds: SEEDS },
  );
}

for (const lang of ['vi', 'en'] as const)
  test(`answers stand in even rows, ${lang}`, async ({ page }) => {
    await page.addInitScript(
      (chosen) => localStorage.setItem('math3d.settings', JSON.stringify({ lang: chosen })),
      lang,
    );
    await openAs(page, GRADE3_NAME);
    await page.evaluate(() => window.__game?.openPracticeItem('num-order-1000', 1, 1));
    await waitDialogSettled(page);
    const found: string[] = [];
    for (const frame of FRAMES) {
      await page.setViewportSize(frame);
      const sets = await answerRows(page);
      expect(sets.length, 'questions with answers to choose').toBeGreaterThan(200);
      const at = `${frame.width}x${frame.height}`;
      const four = sets.filter((set) => set.rows.reduce((a, b) => a + b, 0) === 4);
      const odd = four.filter((set) => !['4', '2,2', '1,1,1,1'].includes(set.rows.join()));
      const narrow = sets.filter((set) => set.narrowest < 48);
      const short = sets.filter((set) => set.empty > 2);
      for (const set of odd.slice(0, 2))
        found.push(`${at} ${set.name}: rows of ${set.rows.join(' and ')} (${odd.length})`);
      for (const set of narrow.slice(0, 2))
        found.push(`${at} ${set.name}: an answer ${set.narrowest} px wide (${narrow.length})`);
      for (const set of short.slice(0, 2))
        found.push(`${at} ${set.name}: ${set.empty} px beside a row are empty (${short.length})`);
    }
    expect(found).toEqual([]);
  });

// A missing letter and a missing word on a small sideways phone: after the third wrong
// try the right answer and the meaning of the word stand whole in the frame, and the
// question does not scroll.
import { type Page, test } from '@playwright/test';
import { answerBoardWrong } from './english-board-answered-wrong';
import { askInLevelPanel, enterLookLevel, pinDraws } from './english-run-in-level-panel';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { presser } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'sets its own window sizes');
});

const SIZES = [
  { width: 640, height: 360 },
  { width: 667, height: 375 },
  { width: 700, height: 360 },
];
const CASES = [
  { stage: 5, slot: { skillId: 'en-look-phonics-short-vowels', kind: 'letter-pick' } },
  { stage: 2, slot: { skillId: 'en-look-u1-pattern', kind: 'fill-pattern' } },
] as const;

const measure = (page: Page, label: string): Promise<string[]> =>
  page.evaluate((where) => {
    const faults: string[] = [];
    const panel = document.getElementById('english-test-run') as HTMLElement;
    const run = panel.querySelector('.english-run') as HTMLElement;
    const item = run.querySelector('.english-run__item') as HTMLElement;
    for (const [name, el] of [
      ['panel', panel],
      ['run', run],
      ['item', item],
    ] as const) {
      const over = Math.max(el.scrollHeight - el.clientHeight, el.scrollWidth - el.clientWidth);
      if (over > 1) faults.push(`${where}: ${name} scrolls ${over}px`);
    }
    const frame = panel.getBoundingClientRect();
    for (const sel of ['.english-gloss', '.english-feedback', '.english-next']) {
      const el = run.querySelector(sel) as HTMLElement | null;
      if (!el || el.getClientRects().length === 0) continue;
      const r = el.getBoundingClientRect();
      if (
        r.left < frame.left - 0.5 ||
        r.right > frame.right + 0.5 ||
        r.top < frame.top - 0.5 ||
        r.bottom > frame.bottom + 0.5
      )
        faults.push(`${where}: ${sel} stands out of the frame`);
    }
    return faults;
  }, label);

test('the told answer fits after three wrong tries, sideways', async ({ page }, info) => {
  await pinDraws(page);
  const press = presser(info);
  await enterLookLevel(page, press, 16);
  const faults: string[] = [];
  for (const size of SIZES) {
    await page.setViewportSize(size);
    for (const { stage, slot } of CASES) {
      await askInLevelPanel(page, [slot], stage);
      const run = page.locator('#english-test-run .english-run');
      await expect(run.locator('.english-widget')).toBeVisible();
      for (let i = 0; i < 3; i++) await answerBoardWrong(page, run, press);
      await expect(run.locator('.english-next')).toBeVisible();
      faults.push(...(await measure(page, `${size.width}x${size.height} ${slot.kind}`)));
    }
  }
  expect(faults).toEqual([]);
});

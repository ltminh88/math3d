// iPads: a child who taps a wrong answer twice must not hit another answer the second time. The
// remark used to open a row of its own in a panel docked at the bottom of the screen and pushed
// the answers up by the height of one button. Every question with answers to choose from is asked
// here, without a hint and with one open; after the wrong tap the same answer, or none, has to lie
// where the finger is.
import { type Page, test } from '@playwright/test';
import { startPlaying } from './island-run-play-helpers';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-portrait', 'the frames are set by the test itself');
});

const LEVELS = ['garden', 'cave', 'market', 'numberfort', 'workshop'];
const FRAMES: Array<[number, number]> = [
  [1180, 820],
  [1024, 661],
  [744, 1133],
  [768, 950],
];

async function open(page: Page, lang: string, level: string): Promise<void> {
  await page.addInitScript(
    (l) => localStorage.setItem('math3d.settings', JSON.stringify({ lang: l })),
    lang,
  );
  await startPlaying(page);
  await page.evaluate(
    (done) => window.__game?.seedProgress({ bridgeComplete: true, completedLevels: done }),
    ['field', 'forest', 'city', 'tower', 'valley', ...LEVELS],
  );
  await page.evaluate((l) => window.__game?.enterLevel(l as never), level);
  await expect(page.locator(`.${level}-panel`)).toBeVisible();
}

/** Taps one wrong answer in every question and lists those where another answer took its place. */
function answersThatSlidInPage(level: string): { asked: number; slid: string[] } {
  const hook = window.__levelSweep;
  if (!hook) throw new Error('no __levelSweep hook');
  const slid: string[] = [];
  let asked = 0;
  for (const skill of hook.skills)
    for (const tier of [1, 2, 3] as const)
      for (const hints of [0, 1]) {
        const [step] = hook.present(skill, 1, tier);
        if (step?.kind !== 'choice' && step?.kind !== 'verdict') continue;
        if (hints) document.querySelector<HTMLElement>(`.${level}-hint-button`)?.click();
        const row = document.querySelector(`.${level}-panel .kit-step:last-child`);
        const wrong =
          step.kind === 'choice'
            ? row?.querySelectorAll<HTMLElement>('.kit-choices button')[step.index === 0 ? 1 : 0]
            : row?.querySelector<HTMLElement>(`[data-verdict="${!step.answer}"]`);
        if (!wrong) throw new Error(`no wrong answer in ${skill} t${tier}`);
        const tapped = wrong.textContent;
        const box = wrong.getBoundingClientRect();
        const [x, y] = [box.left + box.width / 2, box.top + box.height / 2];
        wrong.click();
        asked += 1;
        const under = document
          .elementFromPoint(x, y)
          ?.closest('.kit-choices button, [data-verdict]');
        if (under && under.textContent !== tapped)
          slid.push(`${skill} t${tier}, ${hints} hints: ${tapped} -> ${under.textContent}`);
      }
  return { asked, slid };
}

for (const level of LEVELS)
  for (const lang of ['vi', 'en'])
    test(`${level}: a second tap never hits another answer (${lang})`, async ({ page }) => {
      await open(page, lang, level);
      for (const [width, height] of FRAMES) {
        await page.setViewportSize({ width, height });
        const { asked, slid } = await page.evaluate(answersThatSlidInPage, level);
        expect(asked).toBeGreaterThan(20);
        expect.soft(slid, `${width}x${height}`).toEqual([]);
      }
    });

// iPads: in a column sum (garden, number fort), beside the notes to pick (market) and beside the
// board of tiles (workshop) the hint used to open below the keys, and the remark in a row of its
// own. Those panels are docked at the bottom and grow upwards, so both pushed the keys up by 40 to
// 80 px, a whole row of them, under a finger that was about to tap again. Every question of that
// kind is asked here: with each hint and after a wrong answer the keys are where they were, the
// picture is as large as it was, and nothing in the panel has to be scrolled to.
import { type Page, test } from '@playwright/test';
import { startPlaying } from './island-run-play-helpers';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-portrait', 'the frames are set by the test itself');
});

const LEVELS = ['garden', 'numberfort', 'market', 'workshop'];
const FRAMES: Array<[number, number]> = [
  [1194, 834],
  [1194, 760],
  [1080, 810],
  [1024, 768],
  [1024, 661],
  [744, 1133],
  [768, 950],
  [820, 1180],
];

/** Less than a fifth of a key: a finger over the middle of one still lies well on it. */
const HARDLY_MOVED = 8;

interface Asked {
  asked: number;
  faults: string[];
}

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

/** Asks each question that has such a board, opens its hints and answers it wrong. */
function askBoardsInPage({ level, far }: { level: string; far: number }): Asked {
  const hook = window.__levelSweep;
  const panel = document.querySelector<HTMLElement>(`.${level}-panel`);
  if (!hook || !panel) throw new Error(`the ${level} cannot be asked`);
  const all = (selector: string) => [...panel.querySelectorAll<HTMLElement>(selector)];
  const keys = () => all('.kit-step:last-child button');
  const picture = () =>
    all(level === 'market' ? '.market-scene' : '[data-keeps-answers], .workshop-tiles')[0];
  const press = (button: HTMLElement | undefined) => button?.click();
  type Step = ReturnType<typeof hook.present>[number];
  const answerWrong = (step: Step) => {
    if (step.kind === 'number') {
      for (const digit of String(step.answer + 1))
        press(keys().find((key) => key.textContent === digit));
      press(all('.kit-step:last-child .kit-pad__key--ok')[0]);
    } else if (step.kind === 'multi') {
      const wrong = step.all.length > step.ids.length ? step.all : step.all.slice(1);
      for (const id of wrong) press(all(`.kit-step:last-child [data-choice="${id}"]`)[0]);
      press(all('.kit-step:last-child .kit-multi__done')[0]);
    } else if (step.kind === 'choice') press(keys()[step.index === 0 ? 1 : 0]);
    else throw new Error(`a first step of the kind ${step.kind} has not been thought of`);
  };

  const faults: string[] = [];
  let asked = 0;
  for (const skill of hook.skills)
    for (const tier of [1, 2, 3] as const)
      for (const seed of [1, 2]) {
        const [step] = hook.present(skill, seed, tier);
        const board = level === 'market' ? all('.kit-multi--short')[0] : picture();
        if (!step || !board) continue;
        asked += 1;
        const [key] = keys();
        const place = key?.getBoundingClientRect();
        const height = picture()?.getBoundingClientRect().height ?? 0;
        if (!key || !place || !height) throw new Error(`no keys or no picture in ${skill}`);
        const look = (when: string, says: string) => {
          const now = key.getBoundingClientRect();
          const by = Math.max(Math.abs(now.left - place.left), Math.abs(now.top - place.top));
          const name = `${skill} t${tier} s${seed}, ${when}`;
          if (!key.isConnected) faults.push(`${name}: the keys are gone`);
          else if (by > far) faults.push(`${name}: the keys moved by ${Math.round(by)} px`);
          const shrunk = height - (picture()?.getBoundingClientRect().height ?? 0);
          if (shrunk > height / 20)
            faults.push(
              `${name}: the picture lost ${Math.round(shrunk)} of ${Math.round(height)} px`,
            );
          const hidden = panel.scrollHeight - panel.clientHeight;
          if (hidden > 1) faults.push(`${name}: the panel scrolls ${hidden} px`);
          const words = all(says)[0];
          if (!words?.textContent || !words.offsetHeight) faults.push(`${name}: no words in sight`);
        };
        const hint = document.querySelector<HTMLButtonElement>(`.${level}-hint-button`);
        for (let rung = 1; hint && !hint.disabled && rung <= 3; rung++) {
          hint.click();
          look(`hint ${rung}`, '.hint-area');
        }
        answerWrong(step);
        look('answered wrong', '.feedback');
      }
  return { asked, faults };
}

for (const level of LEVELS)
  for (const lang of ['vi', 'en'])
    test(`${level}: a hint or a remark leaves the keys where they are (${lang})`, async ({
      page,
    }) => {
      await open(page, lang, level);
      for (const [width, height] of FRAMES) {
        await page.setViewportSize({ width, height });
        const { asked, faults } = await page.evaluate(askBoardsInPage, {
          level,
          far: HARDLY_MOVED,
        });
        expect(asked, `${width}x${height}`).toBeGreaterThan(3);
        expect.soft(faults, `${width}x${height}`).toEqual([]);
      }
    });

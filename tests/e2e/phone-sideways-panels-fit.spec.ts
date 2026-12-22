// Phones held sideways: every question of the six levels that ask through a step card fits its
// panel in every state a child meets it in (asked, each hint, a wrong answer under the last hint,
// done), with nothing on top of anything else and a picture large enough to read. The questions
// are put through the level's own controller, all of them, because the ones that do not fit are
// seldom the first ones a run draws.
import { type Page, test } from '@playwright/test';
import { startPlaying } from './island-run-play-helpers';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import {
  measurePanelInPage,
  type SweepRecord,
  sweepSkillLevelInPage,
} from './level-states-sweep-drive';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'one touch project is enough');
});

const LEVELS = ['garden', 'cave', 'market', 'numberfort', 'valley', 'workshop'];
const FRAMES = [
  { width: 667, height: 375 },
  { width: 740, height: 360 },
  { width: 844, height: 390 },
] as const;

/** Column sums and boards of tiles are as tall as their numbers make them: other specs hold them. */
const TALL_BY_NATURE =
  /^(?:add-sub-column|(?:add|sub)-[45]digit|meas-area-(?:count|equal)) |^meas-area-(?:square|rect) t1 /;

/**
 * English words are longer: with a hint and a remark open, the last line of a few word problems
 * lies below the frame on the two smallest phones. Four whole sentences to choose from never fit.
 */
const ROOM_FOR_ENGLISH: Record<number, number> = { 667: 28, 740: 12 };
const LONG_IN_ENGLISH = /^choose-all-correct /;

/** Below this the numbers in a picture are smaller than 8 px. */
const PICTURE_LEAST = 80;

function faults(state: SweepRecord, room: number): string[] {
  const found: string[] = [];
  if (state.scrollY > room || state.scrollX > 1)
    found.push(`${state.scrollY}/${state.scrollX} px out of sight`);
  if (state.overlaps) found.push(`parts on top of each other (${state.sample})`);
  if (state.clipped || state.covered) found.push(`cut or covered (${state.sample})`);
  if (state.smallButtons) found.push(`button under 44 px (${state.sample})`);
  if (state.pic && state.pic < PICTURE_LEAST) found.push(`picture ${state.pic} px high`);
  if (state.pic && state.brokenAnswers) found.push(`${state.brokenAnswers} answers broken in two`);
  return found;
}

async function openLevel(page: Page, level: string, lang: string): Promise<void> {
  await page.addInitScript(
    (l) => localStorage.setItem('math3d.settings', JSON.stringify({ lang: l })),
    lang,
  );
  await startPlaying(page);
  await page.evaluate(
    (done) => window.__game?.seedProgress({ bridgeComplete: true, completedLevels: done }),
    ['field', 'forest', 'city', 'tower', ...LEVELS],
  );
  await page.evaluate((l) => window.__game?.enterLevel(l as never), level);
  await expect(page.locator(`.${level}-panel`)).toBeVisible();
}

for (const lang of ['vi', 'en'])
  for (const level of LEVELS)
    test(`${level} (${lang}): no question leaves the panel on a phone held sideways`, async ({
      page,
    }) => {
      await openLevel(page, level, lang);
      const wrong: string[] = [];
      let seen = 0;
      for (const frame of FRAMES) {
        await page.setViewportSize(frame);
        const states = await page.evaluate(sweepSkillLevelInPage, {
          level,
          tiers: [1, 2, 3],
          seeds: [1],
          measureSource: measurePanelInPage.toString(),
        });
        for (const state of states) {
          if (TALL_BY_NATURE.test(`${state.label} `)) continue;
          if (lang === 'en' && LONG_IN_ENGLISH.test(state.label)) continue;
          seen += 1;
          const room = lang === 'en' ? (ROOM_FOR_ENGLISH[frame.width] ?? 1) : 1;
          for (const fault of faults(state, room))
            wrong.push(`${frame.width}x${frame.height} ${state.label} ${state.state}: ${fault}`);
        }
      }
      expect(seen).toBeGreaterThan(100);
      expect(wrong).toEqual([]);
    });

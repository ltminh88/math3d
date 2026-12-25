// The forest, the tower and the city on iPads whose panel lies along the bottom: held sideways while
// Safari shows its bars, and held upright. In every round of all six stages and every state of a
// round the panel leaves the larger part of the screen to the scene the question is about, nothing
// of that scene hides under it, its own parts keep clear of each other, and the answers stay where
// they are when a remark about one of them comes, upright also when a hint opens.
import { type Page, test } from '@playwright/test';
import { startPlaying } from './island-run-play-helpers';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { measurePanelInPage } from './level-states-sweep-drive';
import { type PlainRecord, walkPlainLevel } from './level-states-sweep-plain';

test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-portrait', 'the frames are set by the test itself');
});

/** The lowest iPads of each way of holding it and the widest; English on the narrowest. */
const RUNS: Array<{ lang: 'vi' | 'en'; held: string; frames: Array<[number, number]> }> = [
  {
    lang: 'vi',
    held: 'sideways',
    frames: [
      [1024, 661],
      [1194, 760],
    ],
  },
  {
    lang: 'vi',
    held: 'upright',
    frames: [
      [744, 1058],
      [768, 950],
      [1024, 1292],
    ],
  },
  {
    lang: 'en',
    held: 'both ways',
    frames: [
      [1024, 661],
      [744, 1058],
    ],
  },
];

/** How much of the screen's height the panel may take, in per cent, also with a hint and a remark
 *  open under a family of four sums. */
const AT_MOST = 48;

interface Look {
  /** Height of the panel in per cent of the screen's; 0 while the challenge round is on. */
  share: number;
  /** Counts, house numbers and parcels that lie under the panel. */
  hidden: string[];
  /** Parts of the panel that lie on each other. */
  crossing: string[];
  /** Letters of the sum that is asked, in px. */
  sum: number;
  /** Where the first answer or key stands; 0 when there is none. */
  answer: number;
}

/** Serialized into the page, so it stands on its own. */
function lookInPage(level: string): Look {
  const drawn = (el: Element) => el.getBoundingClientRect().height > 0;
  const round = document.querySelector('.reasoning-round');
  const panel = document.querySelector(`.${level}-panel`) as HTMLElement;
  if ((round && drawn(round)) || !drawn(panel))
    return { share: 0, hidden: [], crossing: [], sum: 0, answer: 0 };
  const box = panel.getBoundingClientRect();
  const cross = (a: DOMRect, b: DOMRect) =>
    Math.min(a.right, b.right) - Math.max(a.left, b.left) > 2 &&
    Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 2;
  // A line of words is as wide as its row; what counts is where its words stand.
  const words = (el: Element) => {
    const range = document.createRange();
    range.selectNodeContents(el);
    return range.getBoundingClientRect();
  };
  const parts = [...panel.children]
    .filter((el) => drawn(el) && !el.matches('.reward-pop'))
    .map((el) => ({ name: el.className, box: words(el) }));
  const sum = panel.querySelector(
    '.forest-equation, .forest-family, .tower-equation, .tower-claim, .tower-family, .city-equation',
  );
  const answer = [...panel.querySelectorAll('.kit-pad__key, .answer')].find(drawn);
  return {
    share: Math.round((100 * box.height) / innerHeight),
    hidden: [...document.querySelectorAll('.forest-chip, .city-labels > *')]
      .filter((el) => drawn(el) && cross(el.getBoundingClientRect(), box))
      .map((el) => el.textContent ?? ''),
    crossing: parts.flatMap((a, i) =>
      parts.slice(i + 1).flatMap((b) => (cross(a.box, b.box) ? [`${a.name} on ${b.name}`] : [])),
    ),
    sum: sum ? Number.parseFloat(getComputedStyle(sum).fontSize) : 0,
    answer: answer ? Math.round(answer.getBoundingClientRect().top) : 0,
  };
}

/** The shared measure, with what this file asks for in place of its note. */
const measure = `(level) => ({
  ...(${measurePanelInPage.toString()})(level),
  sample: JSON.stringify((${lookInPage.toString()})(level)),
})`;

const enter = async (page: Page, level: string) => {
  await page.evaluate((l) => window.__game?.enterLevel(l as never), level);
  await expect(page.locator(`.${level}-panel`)).toBeVisible();
};
const leave = async (page: Page) => {
  await page.locator('.level-leave').click();
  await expect.poll(() => page.evaluate(() => window.__game?.levelRunning())).toBe(false);
};

function faultsOf(record: PlainRecord): string[] {
  const { share, hidden, crossing, sum }: Look = JSON.parse(record.sample);
  return [
    record.scrollY > 1 && `${record.scrollY} px out of sight`,
    record.smallButtons > 0 && 'a button under 44 px',
    record.smallText > 0 && `words of ${record.minText} px`,
    record.clipped > 0 && 'something cut at the edge',
    record.covered > 0 && 'a button under something',
    record.overlaps > 0 && 'a part or a card on another',
    share > AT_MOST && `the panel takes ${share}% of the height`,
    hidden.length > 0 && `under the panel: ${hidden.join(', ')}`,
    crossing.length > 0 && crossing.join(', '),
    sum > 0 && sum < 24 && `a sum in letters of ${sum} px`,
  ].filter((fault) => typeof fault === 'string');
}

for (const level of ['forest', 'tower', 'city'])
  for (const { lang, held, frames } of RUNS)
    test(`${level}: the panel leaves the scene its room on an iPad, ${held} (${lang})`, async ({
      page,
    }) => {
      await page.addInitScript(
        (l) => localStorage.setItem('math3d.settings', JSON.stringify({ lang: l })),
        lang,
      );
      await startPlaying(page);
      await page.evaluate(
        (done) => window.__game?.seedProgress({ bridgeComplete: true, completedLevels: done }),
        ['field', 'forest', 'city', 'tower'],
      );
      const states = await walkPlainLevel(page, level, frames, enter, leave, measure);
      expect(states.length, 'states looked at').toBeGreaterThan(150 * frames.length);
      const at = ({ frame, label, state }: PlainRecord) => `${frame} ${label} ${state}`;
      const wrong = states.flatMap((s) => faultsOf(s).map((fault) => `${at(s)}: ${fault}`));
      expect(wrong.slice(0, 20), `${wrong.length} faults`).toEqual([]);
      // Three hints are open when a wrong answer brings its remark.
      const staysPut = ({ frame, state }: PlainRecord) => {
        const [width = 0, height = 0] = frame.split('x').map(Number);
        return state === 'wrong-hint' || (height > width && /^hint\d$/.test(state));
      };
      const slid = states.flatMap((s, i) => {
        const before = states[i - 1];
        if (!staysPut(s) || !before) return [];
        const from = (JSON.parse(before.sample) as Look).answer;
        const to = (JSON.parse(s.sample) as Look).answer;
        return Math.abs(to - from) > 2 ? [`${at(s)}: the answers move from ${from} to ${to}`] : [];
      });
      expect(slid.slice(0, 20), `${slid.length} rounds`).toEqual([]);
    });
